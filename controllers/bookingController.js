// eslint-disable-next-line import/no-extraneous-dependencies
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const factory = require('./handlerFactory');
const catchAsync = require('../utils/catchAsync');
const Tour = require('../models/tourModel');
const Booking = require('../models/bookingModel');

exports.getCheckoutSession = catchAsync(async (req, res, next) => {
  // 1) Get the current booked tour
  console.log(req.params.tourId);
  const tour = await Tour.findById(req.params.tourId);
  // 2) Create the session
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    // (Info) about the Session Itself
    allowed_payment_method_types: ['card'],
    // The URL that will be called as sson as the card has been successfully charged.
    success_url: `${req.protocol}://${req.get('host')}/?tour=${req.params.tourId}&user=${req.user.id}&price=${tour.price}`,
    //The page that that the user goes to when they choose to cancel the payment.
    cancel_url: `${req.protocol}://${req.get('host')}/tour/${tour.slug}`,
    // To save the user in one step and make the checkout experience smoother.
    customer_email: req.user.email,

    // Custom Field
    // Will allow us to send data about the session we are currently creating.
    // Because one the purchase is successfull we will get access to the session object again
    // and by then we want to create a new booking in database
    // WILL ONLY WORK WITH THE DEPLYED WEBSITE>
    client_reference_id: req.params.tourId,

    //Details (Info) about the product itself (tour)
    // The Fiels are from stripe
    line_items: [
      {
        price_data: {
          unit_amount: tour.price * 100, //Expected to be in cents
          currency: 'usd',
          product_data: {
            name: `${tour.name} Tour`,
            description: tour.summary,
            // images:  // Need to be images on the internet
          },
        },
        quantity: 1,
      },
    ],
  });
  // 3) Create the session response
  return res.status(200).json({
    status: 'success',
    session,
  });
});

exports.createCheckoutSession = catchAsync(async (req, res, next) => {
  // TEMPORARY SOLUTION. (NOT SEQURE) Everyone can make bookings without paying.
  const { tour, user, price } = req.query;
  if (!tour || !user || !price) return next();
  await Booking.create({ tour, user, price });
  // Redirect => Create an new request to the home page.
  res.redirect(req.originalUrl.split('?')[0]); /// this will create another request to the route url.
});

exports.createBooking = factory.createDocument(Booking);
exports.getAllBookings = factory.getAllDocuments(Booking);
exports.getBooking = factory.getOneDocument(Booking);
//The Admin can update the user from database.
//Update all data but not passwords
exports.updateBooking = factory.updateDocument(Booking);
//The Admin can delete the user from database.
exports.deleteBooking = factory.deleteDocument(Booking);
