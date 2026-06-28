const express = require('express');
const router = express.Router();

//REQUIRE MIDDLEWARE ^
const { isLoggedIn } = require('../middleware.js');

//REQUIRE FILES FOR CUSTOM ERRORS ^
const ExpressError = require('../utils/ExpressError.js');
const asyncWrap = require('../utils/asyncWrap.js');

//REQUIRE BOOKING CONTROLLERS
const bookingController = require('../controllers/booking.js');

//GET BOOKED DATES ROUTE ~
router.get('/api/booked-dates/:id', asyncWrap(bookingController.getBookedDates));

//CREATE BOOKING ROUTE ~
router.post('/:id/create', isLoggedIn, asyncWrap(bookingController.createBooking));

//GET USER BOOKINGS ROUTE ~
router.get('/mybookings', isLoggedIn, asyncWrap(bookingController.getUserBookings));

//CANCEL BOOKING ROUTE ~
router.post('/:id/cancel', isLoggedIn, asyncWrap(bookingController.cancelBooking));

//EXPORT ALL ROUTER TO SERVER.JS
module.exports = router;
