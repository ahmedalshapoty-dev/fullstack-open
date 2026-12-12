require('dotenv').config()

const express = require('express')
const morgan = require('morgan')
const mongoose = require('mongoose')
const path = require('path')
const fs = require('fs')
const Person = require('./models/person')

const app = express()
const PORT = process.env.PORT || 3001
const distPath = path.join(__dirname, 'dist')

app.use(express.json())

morgan.token('post-data', request => {
  return request.method === 'POST'
    ? JSON.stringify(request.body)
    : ''
})

app.use(
  morgan(':method :url :status :res[content-length] - :response-time ms :post-data')
)

// 3.13: Get all persons from MongoDB
app.get('/api/persons', async (request, response) => {
  const persons = await Person.find({}).sort({ name: 1 })
  response.json(persons)
})

// 3.18: Phonebook information from MongoDB
app.get('/info', async (request, response) => {
  const count = await Person.countDocuments({})
  response.send(`
    <h1>Phonebook info</h1>
    <p>Phonebook has info for ${count} people</p>
    <p>${new Date()}</p>
  `)
})

// 3.18: Get one person from MongoDB
app.get('/api/persons/:id', async (request, response) => {
  const person = await Person.findById(request.params.id)

  if (!person) {
    return response.status(404).json({ error: 'person not found' })
  }

  response.json(person)
})

// 3.15: Delete a person from MongoDB
app.delete('/api/persons/:id', async (request, response) => {
  const deletedPerson = await Person.findByIdAndDelete(request.params.id)

  if (!deletedPerson) {
    return response.status(404).json({ error: 'person not found' })
  }

  response.status(204).end()
})

// 3.14, 3.19, 3.20: Create and validate a person
app.post('/api/persons', async (request, response) => {
  const body = request.body || {}

  const person = new Person({
    name: body.name,
    number: body.number
  })

  const savedPerson = await person.save()
  response.status(201).json(savedPerson)
})

// 3.17: Update a person's number
app.put('/api/persons/:id', async (request, response) => {
  const person = await Person.findById(request.params.id)

  if (!person) {
    return response.status(404).json({ error: 'person not found' })
  }

  const body = request.body || {}
  person.name = body.name
  person.number = body.number

  const updatedPerson = await person.save()
  response.json(updatedPerson)
})

// 3.16: Unknown API endpoint
app.use('/api', (request, response) => {
  response.status(404).json({ error: 'unknown endpoint' })
})

// 3.11 and 3.21: Serve the React production build
app.use(express.static(distPath))

app.use((request, response) => {
  const indexFile = path.join(distPath, 'index.html')

  if (request.method === 'GET' && fs.existsSync(indexFile)) {
    return response.sendFile(indexFile)
  }

  if (request.method === 'GET' && request.path === '/') {
    return response.send('Phonebook API is running')
  }

  response.status(404).json({ error: 'unknown endpoint' })
})

// 3.16, 3.19, 3.20: Centralized error handling
const errorHandler = (error, _request, response, _next) => {
  console.error(error.message)

  if (error.name === 'CastError') {
    return response.status(400).json({ error: 'malformatted id' })
  }

  if (error.name === 'ValidationError') {
    return response.status(400).json({ error: error.message })
  }

  if (error.code === 11000) {
    return response.status(400).json({ error: 'name must be unique' })
  }

  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({ error: 'malformed JSON' })
  }

  response.status(500).json({ error: 'internal server error' })
}

app.use(errorHandler)

const start = async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is missing from .env')
  }

  await mongoose.connect(process.env.MONGODB_URI, { family: 4 })
  await Person.init()

  console.log('Connected to MongoDB')

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`)
  })
}

start().catch(error => {
  console.error('Unable to start server:', error.message)
  process.exit(1)
})