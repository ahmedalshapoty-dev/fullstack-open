require('dotenv').config()

const mongoose = require('mongoose')
const Person = require('./models/person')

const args = process.argv.slice(2)

const main = async () => {
  const baseUri = process.env.MONGODB_URI

  if (!baseUri) {
    throw new Error('MONGODB_URI is missing from .env')
  }

  if (![0, 1, 2, 3].includes(args.length)) {
    console.log('Usage:')
    console.log('  node mongo.js')
    console.log('  node mongo.js password')
    console.log('  node mongo.js "Person Name" "040-123456"')
    console.log('  node mongo.js password "Person Name" "040-123456"')
    process.exitCode = 1
    return
  }

  let uri = baseUri
  let name
  let number

  if (args.length === 1 || args.length === 3) {
    const parsedUri = new URL(baseUri)
    parsedUri.password = args[0]
    uri = parsedUri.toString()
  }

  if (args.length === 2) {
    [name, number] = args
  }

  if (args.length === 3) {
    [, name, number] = args
  }

  await mongoose.connect(uri, { family: 4 })

  try {
    await Person.init()

    if (name !== undefined) {
      const person = new Person({ name, number })
      const savedPerson = await person.save()

      console.log(
        `added ${savedPerson.name} number ${savedPerson.number} to phonebook`
      )
    } else {
      const persons = await Person.find({}).sort({ name: 1 })

      console.log('phonebook:')
      persons.forEach(person => {
        console.log(`${person.name} ${person.number}`)
      })
    }
  } finally {
    await mongoose.connection.close()
  }
}

main().catch(async error => {
  console.error(error.message)
  await mongoose.connection.close().catch(() => {})
  process.exitCode = 1
})