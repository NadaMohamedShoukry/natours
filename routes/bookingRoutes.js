const express = require('express');

const router = express.Router({ mergeParams: true });
const bookingController = require('../controllers/bookingController');
const authController = require('../controllers/authController');

router.get(
  '/checkout-session/:tourId',
  authController.authenticate,
  bookingController.getCheckoutSession,
);
module.exports = router;
