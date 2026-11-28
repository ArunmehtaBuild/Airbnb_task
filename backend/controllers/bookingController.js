/**
 * bookingController.js — Request Handlers for Reservation API
 *
 * What it does:
 *   Handles creating, retrieving, and validating property reservations
 *   stored in MongoDB Atlas.
 *
 * Why it exists:
 *   When a user clicks "Reserve" on the booking card, this controller
 *   validates dates and guests, creates a new Booking document, and
 *   returns confirmation data to the React client.
 */

const Booking = require('../models/Booking');
const mongoose = require('mongoose');

/**
 * POST /api/bookings
 * Create a new property reservation in MongoDB Atlas
 */
const createBooking = async (req, res, next) => {
  try {
    const {
      propertyId,
      propertyTitle,
      propertySlug,
      checkIn,
      checkOut,
      nights,
      guests,
      totalPrice,
      guestName,
      guestEmail,
    } = req.body;

    // 1. Basic validation
    if (!checkIn || !checkOut) {
      return res.status(400).json({
        success: false,
        message: 'Both check-in and check-out dates are required.',
      });
    }

    if (!totalPrice || totalPrice <= 0) {
      return res.status(400).json({
        success: false,
        message: 'A valid total price is required for the reservation.',
      });
    }

    // 2. Validate dates order
    if (checkOut <= checkIn) {
      return res.status(400).json({
        success: false,
        message: 'Check-out date must be after check-in date.',
      });
    }

    // 3. Calculate nights if missing
    let computedNights = nights;
    if (!computedNights || computedNights <= 0) {
      const [y1, m1, d1] = checkIn.split('-').map(Number);
      const [y2, m2, d2] = checkOut.split('-').map(Number);
      computedNights = Math.max(
        1,
        Math.round((new Date(y2, m2 - 1, d2) - new Date(y1, m1 - 1, d1)) / (1000 * 60 * 60 * 24))
      );
    }

    // 4. Validate ObjectId if present
    let validPropertyId = null;
    if (propertyId && mongoose.Types.ObjectId.isValid(propertyId)) {
      validPropertyId = propertyId;
    }

    // 5. Create new Booking document in MongoDB Atlas
    const booking = await Booking.create({
      propertyId: validPropertyId,
      propertyTitle: propertyTitle || '2 BHK Tranquil Bluetique Apartment, Candolim',
      propertySlug: propertySlug || '2-bhk-tranquil-bluetique-apartment-candolim',
      checkIn,
      checkOut,
      nights: computedNights,
      guests: guests || { adults: 1, children: 0, infants: 0, total: 1 },
      totalPrice,
      guestName: guestName || 'Guest User',
      guestEmail: guestEmail || 'guest@example.com',
      status: 'confirmed',
    });

    res.status(201).json({
      success: true,
      message: 'Reservation confirmed and saved to MongoDB Atlas!',
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/bookings
 * Retrieve all reservations (latest first)
 */
const getBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 }).limit(20);

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/bookings/:id
 * Retrieve a specific reservation by ID
 */
const getBookingById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking ID format',
      });
    }

    const booking = await Booking.findById(id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  getBookings,
  getBookingById,
};
