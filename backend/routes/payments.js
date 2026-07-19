const express = require('express');
const router = express.Router();
const { auth, customerAuth } = require('../middleware/auth');
const { createOrder, verifyPayment } = require('../controllers/paymentController');

router.post('/create-order', auth, customerAuth, createOrder);
router.post('/verify', auth, customerAuth, verifyPayment);

module.exports = router;
