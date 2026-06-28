const Listing = require('../models/listing');


//GET MAP ROUTE ~
module.exports.allMarkersMap = async(req, res) => {
  const listings = await Listing.find({});
  res.render("./listings/map.ejs", { listings });
}


//GET TERMS & CONDITIONS ROUTE ~
module.exports.tAndC = (req, res) => {
    res.render('./listings/t&c.ejs');
}


//GET PRIVACY, TERMS AND COMPANY DETAILS ROUTE ~
module.exports.comapnyDetails = (req, res) => {
    res.render('./listings/company.ejs');
}


//INDEX ROUTE ~
module.exports.getAllListings = async (req, res) => {
    const {category, search} = req.query;
    let allListings;

    if(category){
        allListings = await Listing.find({categories : category});
        
    } else if (search) {
        const regex = new RegExp(search, 'i');
        allListings = await Listing.find({ 
            $or : [
                {title : regex},
                {location : regex},
                {country : regex},
                {description : regex},
        ]});
        
    } else {
        allListings = await Listing.find({}).sort({ createdAt: -1 });
        
    }
    res.render('./listings/index.ejs', {allListings, category, search});
}


//GET NEW LISTING FORM ROUTE ~
module.exports.renderNewForm = (req, res) => {
    console.log(req.user);
    res.render('./listings/new.ejs');
}


//POST NEW ROUTE ~
module.exports.createListing = async (req, res) => {
    let {location} = req.body.listing;

    const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location)}`,
            {
            headers: {
                'User-Agent': 'nestify-app/1.0 (thehvr21@gmail.com)'
                }
            }
        );

    if (!response.ok) {
        req.flash("error", "Error fetching location. Please try again.");
        return res.redirect("/listings/new");
    }    

    const data = await response.json();
    if(!data.length){
        req.flash("error", "Location not found. Please enter a valid location.");
        return res.redirect("/listings/new");
    }

    let { lat, lon} = data[0];

    const newListing = new Listing(req.body.listing);
    
    // Handle image upload if file is provided
    if(typeof req.file !== 'undefined'){
        let { path : url, filename } = req.file;
        newListing.image = {url, filename}
    }
    
    newListing.owner = req.user._id;
    newListing.geometry = {
        type : 'Point',
        coordinates: [Number(lon), Number(lat)]
    };

    await newListing.save();
    req.flash('success', 'Your listing has been published successfully.');
    res.redirect('/listings');
}


//SHOW ROUTE ~
module.exports.showListing = async (req, res) => {
    const {id} = req.params;
    const listing = await Listing.findById(id)
        .populate({
            path : 'reviews', 
            populate : {path : 'author'},
            })
        .populate('owner');
    if(!listing){
        req.flash('error', 'The requested listing does not exist.');
        res.redirect('/listings');
    } else {
        res.render('./listings/show.ejs', {listing});
    }
}


//GET UPDATE ROUTE ~
module.exports.renderEditForm = async(req, res) => {
    const {id} = req.params;
    const listing = await Listing.findById(id);
    if(!listing){
        req.flash('error', 'The requested listing does not exist.');
        res.redirect('/listings')
    } else {
        let originalImgUrl = listing.image.url;
        originalImgUrl = originalImgUrl.replace('/upload', '/upload/w_200/e_blur:150');
        res.render('./listings/edit.ejs', {listing, originalImgUrl});
    } 
}


//PUT UPDATE ROUTE ~
module.exports.updateListing = async (req, res) => {
    const {id} = req.params;
    let updatedListing = await Listing.findByIdAndUpdate(id, 
        {...req.body.listing}, 
        {runValidators: true, new : true}
    );
    
    if(typeof req.file !== 'undefined'){
       let { path : url, filename } = req.file;
       updatedListing.image = {url, filename};
       await updatedListing.save();
    }

    req.flash('success', 'Changes to your listing have been saved successfully.');
    res.redirect(`/listings/${id}`);
}


//DESTROY ROUTE ~
module.exports.destroyListing = async (req, res) => {
    const {id} = req.params;
    await Listing.findByIdAndDelete(id);
    req.flash('success', 'Your listing has been removed successfully.');
    res.redirect('/listings');
}


//ADD TO WISHLIST ROUTE ~
module.exports.addToWishlist = async (req, res) => {
    const {id} = req.params;
    const userId = req.user._id;
    
    const User = require('../models/user.js');
    
    try {
        // Check if listing is already in wishlist
        let user = await User.findById(userId);
        
        if(user.wishlist.includes(id)) {
            req.flash('info', 'This listing is already in your wishlist.');
            return res.redirect(`/listings/${id}`);
        }
        
        // Add to wishlist
        await User.findByIdAndUpdate(userId, {
            $push: { wishlist: id }
        });
        
        req.flash('success', 'Listing added to your wishlist!');
        res.redirect(`/listings/${id}`);
    } catch (err) {
        req.flash('error', 'Error adding to wishlist.');
        res.redirect(`/listings/${id}`);
    }
}


//REMOVE FROM WISHLIST ROUTE ~
module.exports.removeFromWishlist = async (req, res) => {
    const {id} = req.params;
    const userId = req.user._id;
    
    const User = require('../models/user.js');
    
    try {
        // Remove from wishlist
        await User.findByIdAndUpdate(userId, {
            $pull: { wishlist: id }
        });
        
        req.flash('success', 'Listing removed from your wishlist.');
        res.redirect(`/listings/${id}`);
    } catch (err) {
        req.flash('error', 'Error removing from wishlist.');
        res.redirect(`/listings/${id}`);
    }
}


//GET WISHLIST ROUTE ~
module.exports.getWishlist = async (req, res) => {
    try {
        const User = require('../models/user.js');
        const user = await User.findById(req.user._id).populate('wishlist');
        
        res.render('./listings/wishlist.ejs', { wishlist: user.wishlist });
    } catch (err) {
        req.flash('error', 'Error loading wishlist.');
        res.redirect('/listings');
    }
}
//GET POPULAR LISTINGS (SORTED BY BOOKING COUNT) ~
module.exports.getPopularListings = async (req, res) => {
    try {
        // Find all listings and populate their bookings
        const listings = await Listing.find({})
            .populate('bookings')
            .lean();
        
        // Count confirmed bookings for each listing
        const listingsWithBookingCount = listings.map(listing => ({
            ...listing,
            bookingCount: (listing.bookings || []).filter(booking => booking.status === 'confirmed').length
        }));
        
        // Sort by booking count (descending - highest first)
        const popularListings = listingsWithBookingCount
            .sort((a, b) => b.bookingCount - a.bookingCount)
            .slice(0, 12); // Get top 12 popular listings
        
        res.render('./listings/popular.ejs', { popularListings });
    } catch (err) {
        req.flash('error', 'Error loading popular listings.');
        res.redirect('/listings');
    }
}


//GET WEATHER FOR LISTING ~
module.exports.getWeather = async (req, res) => {
    try {
        const { id } = req.params;
        const WEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;
        
        console.log('=== WEATHER REQUEST ===');
        console.log('Listing ID:', id);
        console.log('API Key present:', !!WEATHER_API_KEY);
        
        if (!WEATHER_API_KEY) {
            console.error('ERROR: Weather API key not configured in .env');
            return res.status(500).json({ error: 'Weather API key not configured' });
        }
        
        // Get listing location
        const listing = await Listing.findById(id);
        if (!listing) {
            console.error('ERROR: Listing not found:', id);
            return res.status(404).json({ error: 'Listing not found' });
        }
        
        console.log('Listing found:', listing.title);
        console.log('Geometry:', listing.geometry);
        
        // Check if geometry exists
        if (!listing.geometry || !listing.geometry.coordinates) {
            console.error('ERROR: Listing does not have coordinates');
            return res.status(400).json({ error: 'Listing does not have location coordinates' });
        }
        
        // Extract coordinates from geometry
        const [longitude, latitude] = listing.geometry.coordinates;
        console.log('Coordinates - Lat:', latitude, 'Lon:', longitude);
        
        // Fetch current weather and forecast from OpenWeatherMap
        const weatherUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&appid=${WEATHER_API_KEY}&units=metric`;
        console.log('API URL:', weatherUrl.substring(0, 100) + '...');
        
        const response = await fetch(weatherUrl);
        console.log('API Response Status:', response.status);
        
        if (!response.ok) {
            const errorData = await response.text();
            console.error('API Error Response:', errorData);
            return res.status(500).json({ error: 'Failed to fetch weather data from OpenWeatherMap' });
        }
        
        const data = await response.json();
        console.log('API Data received, forecast items:', data.list.length);
        
        // Format current weather (first data point)
        const currentWeather = {
            temp: Math.round(data.list[0].main.temp),
            feelsLike: Math.round(data.list[0].main.feels_like),
            condition: data.list[0].weather[0].main,
            description: data.list[0].weather[0].description,
            humidity: data.list[0].main.humidity,
            windSpeed: Math.round(data.list[0].wind.speed),
            icon: data.list[0].weather[0].icon,
            pressure: data.list[0].main.pressure,
            visibility: (data.list[0].visibility / 1000).toFixed(1),
        };
        
        // Format 5-day forecast (one per day - every 8 entries since API gives 3-hour forecasts)
        const forecast = [];
        for (let i = 0; i < data.list.length; i += 8) {
            const day = data.list[i];
            forecast.push({
                date: new Date(day.dt * 1000).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' }),
                tempMax: Math.round(day.main.temp_max),
                tempMin: Math.round(day.main.temp_min),
                condition: day.weather[0].main,
                icon: day.weather[0].icon,
            });
        }
        
        const responseData = {
            location: `${listing.location}, ${listing.country}`,
            currentWeather,
            forecast: forecast.slice(0, 5) // Limit to 5 days
        };
        
        console.log('Sending weather response');
        res.json(responseData);
    } catch (err) {
        console.error('=== WEATHER ERROR ===');
        console.error('Error Message:', err.message);
        console.error('Error Stack:', err.stack);
        res.status(500).json({ error: 'Error fetching weather data: ' + err.message });
    }
}