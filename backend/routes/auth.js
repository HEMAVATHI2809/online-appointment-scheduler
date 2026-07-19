const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { validateSignup, validateLogin, validateProfileUpdate } = require('../middleware/validation');
const { signup, login, getMe, updateMe } = require('../controllers/authController');

router.post('/signup', validateSignup, signup);
router.post('/login', validateLogin, login);
router.get('/me', auth, getMe);
router.put('/me', auth, validateProfileUpdate, updateMe);

module.exports = router;
