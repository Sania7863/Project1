const express = require('express');
const router = express.Router();

//REQUIRE STORAGE CLOUDINARY ^
const {storage} = require('../cloudConfig.js');

//MULTER ^
const multer  = require('multer');
const upload = multer({ storage });


//REQUIRE ISAUTHENTICATE & ISAUTHORIZED & VALIDATELISTING ^
const {isLoggedIn, isOwner, validateListing, isHost} = require('../middleware.js');

//REQUIRE FILES FOR CUSTOM ERRORS ^
const ExpressError = require('../utils/ExpressError.js');
const asyncWrap = require('../utils/asyncWrap.js');


//REQUIRE LISTING CONTROLLERS
const listingController = require('../controllers/listing.js')


//GET MAP ROUTE ~
router.get('/map', listingController.allMarkersMap);


//GET TERMS & CONDITIONS ROUTE ~
router.get('/terms&conditions', listingController.tAndC);


//GET PRIVACY, TERMS AND COMPANY DETAILS ROUTE ~
router.get('/companydetails', listingController.comapnyDetails);

//GET POPULAR LISTINGS ROUTE ~
router.get('/popular', asyncWrap(listingController.getPopularListings));

// '/listings' ROUTE ~ index & post 
router
    .route('/')
    .get(asyncWrap(listingController.getAllListings))
    .post(
        isLoggedIn,
        isHost,
        validateListing, 
        upload.single('listing[image]'),  
        asyncWrap(listingController.createListing));
    


//GET NEW ROUTE ~isHost, 
router.get('/new', isLoggedIn, listingController.renderNewForm);


// '/listings/:id'  ROUTE ~  show, update, & destroy
router
    .route('/:id')
    .get(asyncWrap(listingController.showListing))
    .put(isLoggedIn, 
        isOwner, 
        validateListing, 
        upload.single('listing[image]'), 
        asyncWrap(listingController.updateListing))
    .delete(isLoggedIn, isOwner, asyncWrap(listingController.destroyListing));


//GET UPDATE ROUTE ~
router.get('/:id/edit', isLoggedIn, isOwner, asyncWrap(listingController.renderEditForm));


//GET WEATHER ROUTE ~
router.get('/:id/weather', asyncWrap(listingController.getWeather));


//ADD TO WISHLIST ROUTE ~
router.post('/:id/addWishlist', isLoggedIn, asyncWrap(listingController.addToWishlist));


//REMOVE FROM WISHLIST ROUTE ~
router.post('/:id/removeWishlist', isLoggedIn, asyncWrap(listingController.removeFromWishlist));


//GET WISHLIST ROUTE ~
router.get('/wishlist/view', isLoggedIn, asyncWrap(listingController.getWishlist));


//EXPORT ALL ROUTER TO SERVER.JS
module.exports = router;