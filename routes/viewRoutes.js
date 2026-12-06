const express = require('express');
const viewsController = require('../controllers/viewsController');
const authController = require('../controllers/authController');
const bookingController = require('../controllers/bookingController');
const router = express.Router();

//A route to access te template
// get -> for rendering templates in the browser

router.get(
  '/',
  bookingController.createCheckoutSession,
  authController.isLoggedIn,
  viewsController.getOverview,
);
router.get(
  '/tour/:slug',
  authController.isLoggedIn,
  viewsController.getTourDetails,
);
router.get('/login', authController.isLoggedIn, viewsController.getLoginForm);
router.get('/me', authController.authenticate, viewsController.getAccount);
router.get(
  '/my-tours',
  authController.authenticate,
  viewsController.getMyTours,
);

router.post(
  '/submit-user-data',
  authController.authenticate,
  viewsController.updateUserData,
);
module.exports = router;
