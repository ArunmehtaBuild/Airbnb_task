/**
 * bookingRoutes.js — API Route Definitions for Reservations
 *
 * Routes:
 *   POST /api/bookings     → createBooking (Save new reservation to DB)
 *   GET  /api/bookings     → getBookings (View all reservations)
 *   GET  /api/bookings/:id → getBookingById (View single reservation)
 */

const express = require('express');
const router = express.Router();
const {
  createBooking,
  getBookings,
  getBookingById,
} = require('../controllers/bookingController');

// Create new booking
router.post('/bookings', createBooking);

// Get all bookings
router.get('/bookings', getBookings);

// Get single booking by ID
router.get('/bookings/:id', getBookingById);

module.exports = router;
