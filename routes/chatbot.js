const express = require('express');
const router = express.Router();

//REQUIRE CHATBOT CONTROLLERS
const chatbotController = require('../controllers/chatbot.js');

//REQUIRE FILES FOR CUSTOM ERRORS ^
const asyncWrap = require('../utils/asyncWrap.js');

//GET CHATBOT PAGE ROUTE ~
router.get('/', chatbotController.getChatbotPage);

//TEST API KEY ROUTE ~
router.get('/api/test-key', asyncWrap(chatbotController.testAPIKey));

//POST MESSAGE ROUTE ~
router.post('/api/send-message', asyncWrap(chatbotController.sendMessage));

//EXPORT ALL ROUTER TO SERVER.JS
module.exports = router;
