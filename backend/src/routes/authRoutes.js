const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const protectRoute = require('../middleware/authMiddleware');

const registerValidations = [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('name').notEmpty().trim()
];

const loginValidations = [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty()
];

router.post('/register', registerValidations, authController.register);

router.post('/login', loginValidations, authController.login);

router.get('/verify-token', protectRoute, authController.verifyToken);

module.exports = router;
