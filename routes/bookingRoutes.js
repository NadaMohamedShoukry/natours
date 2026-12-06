const express = require('express');

const router = express.Router({ mergeParams: true });
const bookingController = require('../controllers/bookingController');
const authController = require('../controllers/authController');
router.use(authController.authenticate);
router.get('/checkout-session/:tourId', bookingController.getCheckoutSession);

//authorize anly to admins
router.use(authController.authorize('admin', 'lead-guide'));
router
  .route('/')
  .get(bookingController.getAllBookings)
  .post(bookingController.createBooking);
router
  .route('/:id')
  .get(bookingController.getBooking)
  .patch(bookingController.updateBooking)
  .delete(bookingController.deleteBooking);
module.exports = router;
