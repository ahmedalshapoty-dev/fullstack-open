const mongoose = require('mongoose')

const personSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    minlength: 3,
    trim: true
  },
  number: {
    type: String,
    required: true,
    minlength: 8,
    trim: true,
    validate: {
      validator: number => /^\d{2,3}-\d+$/.test(number),
      message: props => `${props.value} is not a valid phone number!`
    }
  },
  nameKey: {
    type: String,
    select: false
  }
})

personSchema.pre('validate', function () {
  if (this.name) {
    this.nameKey = this.name.trim().toLowerCase()
  }
})

personSchema.index(
  { nameKey: 1 },
  {
    unique: true,
    partialFilterExpression: { nameKey: { $type: 'string' } }
  }
)

personSchema.set('toJSON', {
  transform: (_document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString()
    delete returnedObject._id
    delete returnedObject.__v
    delete returnedObject.nameKey
  }
})

module.exports = mongoose.model('Person', personSchema)