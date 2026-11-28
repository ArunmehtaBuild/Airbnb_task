/**
 * Booking.js — Mongoose Schema & Model for Property Reservations
 *
 * What it does:
 *   Defines the schema for Booking documents in MongoDB Atlas.
 *   Stores property reference, travel dates, guest count breakdown,
 *   total computed pricing, and guest contact information.
 *
 * Why it exists:
 *   Persists reservation requests when a user clicks "Reserve"
 *   on the property listing page.
 */

const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: false,
    },
    propertyTitle: {
      type: String,
      required: true,
      default: '2 BHK Tranquil Bluetique Apartment, Candolim',
    },
    propertySlug: {
      type: String,
      default: '2-bhk-tranquil-bluetique-apartment-candolim',
    },
    checkIn: {
      type: String,
      required: [true, 'Check-in date is required'],
    },
    checkOut: {
      type: String,
      required: [true, 'Check-out date is required'],
    },
    nights: {
      type: Number,
      required: [true, 'Number of nights is required'],
      min: [1, 'Minimum stay is 1 night'],
    },
    guests: {
      adults: { type: Number, default: 1 },
      children: { type: Number, default: 0 },
      infants: { type: Number, default: 0 },
      total: { type: Number, default: 1 },
    },
    totalPrice: {
      type: Number,
      required: [true, 'Total price is required'],
    },
    guestName: {
      type: String,
      default: 'Guest User',
    },
    guestEmail: {
      type: String,
      default: 'guest@example.com',
    },
    status: {
      type: String,
      enum: ['confirmed', 'cancelled', 'pending'],
      default: 'confirmed',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Booking', bookingSchema);
