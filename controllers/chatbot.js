// Simple rule-based chatbot with no API key needed

//GET CHATBOT PAGE ~
module.exports.getChatbotPage = (req, res) => {
    res.render('./chatbot/chat.ejs');
}

// Knowledge base for chatbot responses
const knowledgeBase = {
    greetings: {
        keywords: ['hello', 'hi', 'hey', 'greetings', 'good morning', 'good afternoon', 'good evening'],
        responses: [
            'Hello! Welcome to Nestify. How can I assist you today?',
            'Hi there! 👋 What can I help you with?',
            'Greetings! Feel free to ask me anything about our properties and services.'
        ]
    },
    listings: {
        keywords: ['listing', 'property', 'rent', 'book', 'accommodation', 'apartment', 'house', 'cabin'],
        responses: [
            'We have a variety of listings including apartments, houses, cabins, and more! You can browse our collection and filter by location, price, and amenities. Would you like help finding a specific type of property?',
            'Looking for a place to stay? Browse our diverse selection of listings. You can filter by your preferences and find the perfect accommodation!'
        ]
    },
    pricing: {
        keywords: ['price', 'cost', 'how much', 'expensive', 'cheaper', 'discount', 'payment', 'charge'],
        responses: [
            'Pricing varies based on the property, location, and season. Use our filters to see prices for listings that match your interests and dates.',
            'Our properties have different price points to suit various budgets. Check the listing details for specific pricing information.'
        ]
    },
    booking: {
        keywords: ['book', 'reserve', 'reservation', 'check-in', 'checkout', 'dates', 'available'],
        responses: [
            'To book a property, simply select your check-in and check-out dates, review the listing details, and confirm your reservation. Make sure all your information is correct before submitting!',
            'Booking is easy! Choose your desired dates, review the property details, and proceed with payment. You\'ll receive a confirmation email shortly after.'
        ]
    },
    reviews: {
        keywords: ['review', 'rating', 'comment', 'feedback', 'experience', 'guest'],
        responses: [
            'Reviews are important to us! After your stay, you can leave feedback about your experience to help other guests make informed decisions.',
            'Check guest reviews before booking to get insights about properties. Your feedback after staying also helps maintain our community standards.'
        ]
    },
    help: {
        keywords: ['help', 'support', 'problem', 'issue', 'error', 'not working', 'bug', 'contact'],
        responses: [
            'I\'m here to help! If you need assistance, please visit our Company Details page or contact our support team. What seems to be the issue?',
            'Need help? Our support team is ready to assist. Please let me know what you\'re experiencing!'
        ]
    },
    payment: {
        keywords: ['payment', 'pay', 'credit card', 'refund', 'transaction', 'billing'],
        responses: [
            'We accept various payment methods for your convenience. Payment processing is secure and encrypted. If you have payment issues, please contact support.',
            'Payments are processed securely. For refund questions or payment issues, please reach out to our support team.'
        ]
    },
    account: {
        keywords: ['account', 'profile', 'login', 'password', 'sign up', 'register', 'user'],
        responses: [
            'You can create an account on our platform to list properties or make bookings. Visit the Sign Up page to get started!',
            'To manage your account, log in with your credentials. You can update your profile and view your bookings anytime.'
        ]
    }
};

// Get random response from array
function getRandomResponse(responses) {
    return responses[Math.floor(Math.random() * responses.length)];
}

// Find matching response based on keywords
function findResponse(userMessage) {
    const messageLower = userMessage.toLowerCase();
    
    for (const category in knowledgeBase) {
        const categoryData = knowledgeBase[category];
        for (const keyword of categoryData.keywords) {
            if (messageLower.includes(keyword)) {
                return getRandomResponse(categoryData.responses);
            }
        }
    }
    
    // Default response if no keywords match
    const defaultResponses = [
        'That\'s an interesting question! I\'m still learning. Could you rephrase that or ask about listings, bookings, pricing, or account features?',
        'I didn\'t quite understand that. Try asking about our properties, bookings, pricing, or how to use Nestify!',
        'I\'m here to help with questions about Nestify. Ask me about accommodations, bookings, or account help!'
    ];
    
    return getRandomResponse(defaultResponses);
}

//TEST API KEY ~ (kept for compatibility, no longer needed)
module.exports.testAPIKey = async (req, res) => {
    res.json({ 
        success: true, 
        message: 'Chatbot is running with local responses - no API key needed!',
        apiKeyStatus: 'not required',
        mode: 'local'
    });
}

//SEND MESSAGE - Local Response System ~
module.exports.sendMessage = async (req, res) => {
    const { message } = req.body;
    
    if (!message || message.trim() === '') {
        return res.status(400).json({ success: false, error: 'Message cannot be empty' });
    }
    
    try {
        // Get AI response from local knowledge base
        const reply = findResponse(message);
        
        console.log('User:', message);
        console.log('Bot:', reply);
        
        res.json({ 
            success: true, 
            reply: reply 
        });
    } catch (err) {
        console.error('Chatbot Error:', err.message);
        res.status(500).json({ 
            success: false,
            error: 'Failed to generate response',
            details: err.message
        });
    }
}
