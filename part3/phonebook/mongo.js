require('dotenv').config()

const mongoose = require('mongoose')
const Person = require('./models/person')

const args = process.argv.slice(2)

const main = async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is missing from .env')
  }

  await mongoose.connect(process.env.MONGODB_URI, { family: 4 })
  await Person.init()

  if (args.length === 0) {
    const persons = await Person.find({}).sort({ name: 1 })

    console.log('phonebook:')
    persons.forEach(person => {
      console.log(`${person.name} ${person.number}`)
    })
  } else if (args.length === 2) {
    const person = new Person({
      name: args[0],
      number: args[1]
    })

    const savedPerson = await person.save()
    console.log(`added ${savedPerson.name} number ${savedPerson.number} to phonebook`)
  } else {
    console.log('Usage:')
    console.log('  node mongo.js')
    console.log('  node mongo.js "Person Name" "040-123456"')
    process.exitCode = 1
  }

  await mongoose.connection.close()
}

main().catch(async error => {
  console.error(error.message)
  await mongoose.connection.close().catch(() => {})
  process.exitCode = 1
})