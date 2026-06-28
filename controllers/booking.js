const Booking = require('../models/booking.js');
const Listing = require('../models/listing.js');

//GET BOOKED DATES FOR A LISTING ~
module.exports.getBookedDates = async (req, res) => {
    const {id} = req.params;
    
    try {
        const bookings = await Booking.find({
            listing : id,
            status : 'confirmed'
        });
        
        // Convert bookings to array of booked dates
        const bookedDates = [];
        bookings.forEach(booking => {
            let currentDate = new Date(booking.checkInDate);
            const checkOutDate = new Date(booking.checkOutDate);
            
            while (currentDate < checkOutDate) {
                bookedDates.push(currentDate.toISOString().split('T')[0]);
                currentDate.setDate(currentDate.getDate() + 1);
            }
        });
        
        res.json({ success: true, bookedDates });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Error fetching booked dates' });
    }
}

//CREATE BOOKING ~
module.exports.createBooking = async (req, res) => {
    const {id} = req.params;
    const {checkInDate, checkOutDate} = req.body;
    
    try {
        // Validate dates
        const checkIn = new Date(checkInDate);
        const checkOut = new Date(checkOutDate);
        
        if (checkIn >= checkOut) {
            req.flash('error', 'Check-out date must be after check-in date.');
            return res.redirect(`/listings/${id}`);
        }
        
        if (checkIn < new Date()) {
            req.flash('error', 'Check-in date cannot be in the past.');
            return res.redirect(`/listings/${id}`);
        }
        
        // Get the listing
        const listing = await Listing.findById(id);
        if (!listing) {
            req.flash('error', 'Listing not found.');
            return res.redirect('/listings');
        }
        
        // Check if dates are available
        const existingBooking = await Booking.findOne({
            listing : id,
            status : 'confirmed',
            $or: [
                {
                    checkInDate: { $lt: checkOut },
                    checkOutDate: { $gt: checkIn }
                }
            ]
        });
        
        if (existingBooking) {
            req.flash('error', 'These dates are already booked. Please choose different dates.');
            return res.redirect(`/listings/${id}`);
        }
        
        // Calculate number of nights and total price
        const numberOfNights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
        const totalPrice = numberOfNights * listing.price * 1.18; // Including 18% GST
        
        // Create booking
        const newBooking = new Booking({
            listing : id,
            user : req.user._id,
            checkInDate : checkIn,
            checkOutDate : checkOut,
            numberOfNights,
            totalPrice,
        });
        
        await newBooking.save();
        
        // Add booking to listing
        await Listing.findByIdAndUpdate(id, {
            $push: { bookings: newBooking._id }
        });
        
        req.flash('success', `Booking confirmed! ${numberOfNights} night(s) | Total: ₹${totalPrice.toFixed(0)}`);
        res.redirect(`/listings/${id}`);
    } catch (err) {
        req.flash('error', 'Error creating booking. Please try again.');
        res.redirect(`/listings/${id}`);
    }
}

//GET USER'S BOOKINGS ~
module.exports.getUserBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ user: req.user._id, status: 'confirmed' })
            .populate('listing')
            .sort({ checkInDate: -1 });
        
        res.render('./listings/mybookings.ejs', { bookings });
    } catch (err) {
        req.flash('error', 'Error loading your bookings.');
        res.redirect('/listings');
    }
}

//CANCEL BOOKING ~
module.exports.cancelBooking = async (req, res) => {
    const {id} = req.params;
    
    try {
        const booking = await Booking.findById(id);
        
        if (!booking) {
            req.flash('error', 'Booking not found.');
            return res.redirect('/listings/mybookings');
        }
        
        // Check if user owns the booking
        if (!booking.user.equals(req.user._id)) {
            req.flash('error', 'You can only cancel your own bookings.');
            return res.redirect('/listings/mybookings');
        }
        
        // Check if cancellation is allowed (must be at least 24 hours before check-in)
        const hoursBeforeCheckIn = (new Date(booking.checkInDate) - new Date()) / (1000 * 60 * 60);
        if (hoursBeforeCheckIn < 24) {
            req.flash('error', 'Cancellations must be made at least 24 hours before check-in.');
            return res.redirect('/listings/mybookings');
        }
        
        // Cancel booking
        booking.status = 'cancelled';
        await booking.save();
        
        req.flash('success', 'Booking cancelled successfully.');
        res.redirect('/listings/mybookings');
    } catch (err) {
        req.flash('error', 'Error cancelling booking.');
        res.redirect('/listings/mybookings');
    }
}
