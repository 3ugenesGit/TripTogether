import crypto from 'crypto';
import Booking from '../models/Booking.js';
import Savings from '../models/Savings.js';

/**
 * Generates a canonical hash for a payload.
 */
export const generatePayloadHash = (payload) => {
  const canonicalString = JSON.stringify(payload, Object.keys(payload).sort());
  return crypto.createHash('sha256').update(canonicalString).digest('hex');
};

/**
 * Process a booking with idempotency.
 */
export const processBooking = async (bookingData) => {
  const { requestKey, ...payload } = bookingData;
  const payloadHash = generatePayloadHash(payload);

  // Check for existing requestKey
  const existingById = await Booking.findOne({ requestKey });
  if (existingById) {
    if (existingById.payloadHash !== payloadHash) {
      const error = new Error('Request key conflict: payload mismatch');
      error.status = 409;
      throw error;
    }
    return existingById; // Return existing record (idempotent)
  }

  // Check for existing record by payload (optional, but good for robust retries)
  const existingByPayload = await Booking.findOne({ payloadHash });
  if (existingByPayload) {
    return existingByPayload;
  }

  return await Booking.create({ ...bookingData, payloadHash });
};

/**
 * Process a savings event with idempotency.
 */
export const processSavings = async (savingsData) => {
  const { requestKey, ...payload } = savingsData;
  const payloadHash = generatePayloadHash(payload);

  const existing = await Savings.findOne({ requestKey });
  if (existing) {
    if (existing.payloadHash !== payloadHash) {
      const error = new Error('Request key conflict');
      error.status = 409;
      throw error;
    }
    return existing;
  }

  return await Savings.create({ ...savingsData, payloadHash });
};

/**
 * Calculates net savings for a trip.
 */
export const calculateNetSavings = async (tripId) => {
  const savings = await Savings.find({ trip: tripId });
  const total = savings.reduce((sum, s) => sum + s.amount, 0);
  return total;
};
