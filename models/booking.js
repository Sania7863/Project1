const mongoose = require('mongoose');
const Schema = mongoose.Schema;

//BOOKING SCHEMA :
const bookingSchema = new Schema({
    listing : {
        type : Schema.Types.ObjectId,
        ref : 'Listing',
        required : true,
    },
    user : {
        type : Schema.Types.ObjectId,
        ref : 'User',
        required : true,
    },
    checkInDate : {
        type : Date,
        required : true,
    },
    checkOutDate : {
        type : Date,
        required : true,
    },
    numberOfNights : {
        type : Number,
        required : true,
    },
    totalPrice : {
        type : Number,
        required : true,
    },
    status : {
        type : String,
        enum : ['confirmed', 'cancelled'],
        default : 'confirmed',
    },
    createdAt : {
        type : Date,
        default : Date.now,
    },
});

module.exports = mongoose.model('Booking', bookingSchema);
