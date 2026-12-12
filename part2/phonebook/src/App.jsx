import { useEffect, useState } from 'react'
import personsService from './services/persons'
import Filter from './components/Filter'
import PersonForm from './components/PersonForm'
import Persons from './components/Persons'
import Notification from './components/Notification'

const App = () => {
  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [filter, setFilter] = useState('')
  const [notification, setNotification] = useState({
    message: '',
    type: ''
  })

  const notify = (message, type = 'success') => {
    setNotification({ message, type })
  }

  useEffect(() => {
    personsService.getAll()
      .then(setPersons)
      .catch(error => {
        console.error(error)
        setNotification({
          message: 'Could not load phonebook data',
          type: 'error'
        })
      })
  }, [])

  useEffect(() => {
    if (!notification.message) return undefined

    const timeoutId = setTimeout(() => {
      setNotification({ message: '', type: '' })
    }, 5000)

    return () => clearTimeout(timeoutId)
  }, [notification])

  const addPerson = async event => {
    event.preventDefault()

    const name = newName.trim()
    const number = newNumber.trim()

    if (!name || !number) {
      notify('Name and number are required', 'error')
      return
    }

    const existing = persons.find(
      person => person.name.toLowerCase() === name.toLowerCase()
    )

    if (existing) {
      const confirmed = window.confirm(
        `${existing.name} is already added to phonebook. Replace the old number?`
      )

      if (!confirmed) return

      try {
        const updated = await personsService.update(existing.id, {
          ...existing,
          number
        })

        setPersons(current =>
          current.map(person => person.id === existing.id ? updated : person)
        )

        notify(`Updated ${updated.name}'s number`)
        setNewName('')
        setNewNumber('')
      } catch (error) {
        if (error.response?.status === 404) {
          setPersons(current =>
            current.filter(person => person.id !== existing.id)
          )
          notify(`${existing.name} was already removed from the server`, 'error')
        } else {
          notify(error.response?.data?.error || 'Could not update the number', 'error')
        }
      }

      return
    }

    try {
      const created = await personsService.create({ name, number })
      setPersons(current => current.concat(created))
      setNewName('')
      setNewNumber('')
      notify(`Added ${created.name}`)
    } catch (error) {
      notify(error.response?.data?.error || 'Could not add person', 'error')
    }
  }

  const deletePerson = async person => {
    const confirmed = window.confirm(`Delete ${person.name}?`)
    if (!confirmed) return

    try {
      await personsService.remove(person.id)
      setPersons(current => current.filter(item => item.id !== person.id))
      notify(`Deleted ${person.name}`)
    } catch (error) {
      if (error.response?.status === 404) {
        setPersons(current => current.filter(item => item.id !== person.id))
        notify(`${person.name} was already removed from the server`, 'error')
      } else {
        notify(error.response?.data?.error || `Could not delete ${person.name}`, 'error')
      }
    }
  }

  const filteredPersons = persons.filter(person =>
    person.name.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <div className="container">
      <h1>Phonebook</h1>

      <Notification
        message={notification.message}
        type={notification.type}
      />

      <Filter
        value={filter}
        onChange={event => setFilter(event.target.value)}
      />

      <h3>Add a new</h3>

      <PersonForm
        onSubmit={addPerson}
        newName={newName}
        onNameChange={event => setNewName(event.target.value)}
        newNumber={newNumber}
        onNumberChange={event => setNewNumber(event.target.value)}
      />

      <h2>Numbers</h2>

      <Persons
        persons={filteredPersons}
        onDelete={deletePerson}
      />
    </div>
  )
}

export default App