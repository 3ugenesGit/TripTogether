import mongoose from 'mongoose';

const savingsSchema = new mongoose.Schema({
  trip: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Trip',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    default: 'KES'
  },
  requestKey: {
    type: String,
    required: true,
    unique: true
  },
  payloadHash: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

const Savings = mongoose.model('Savings', savingsSchema);

export default Savings;
