const Tour = require('../models/tourModel');
const User = require('../models/userModel');
const Booking = require('../models/bookingModel');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');

exports.getOverview = catchAsync(async (req, res, next) => {
  // 1) Get tour data from collection
  const tours = await Tour.find();
  // 2) Build template

  // 3) Render the template using the data
  //will rener the template we pass in
  res.status(200).render('overview', {
    title: 'All Tours',
    tours,
  });
});

// exports.getBase = (req, res) => {
//   //will rener the template we pass in
//   res.status(200).render('base', {
//     // how to pass data to the template
//     // they are called locals in pug file
//     tour: 'The forest hiker',
//     user: 'Nada',
//   });
// };

exports.getTourDetails = catchAsync(async (req, res, next) => {
  const { slug } = req.params;
  // 1) Get the data for the requested tour (including reviews and guides)
  const tour = await Tour.findOne({ slug }).populate({
    path: 'reviews',
    select: 'review rating user',
  });
  if (!tour) {
    return next(new AppError('No tour found', 404));
  }
  // 2) Build template
  // 3) Render template using tour data
  //will rener the template we pass in
  res.status(200).render('tour', {
    title: `${tour.name} tour`,
    tour,
  });
});

exports.getLoginForm = (req, res, next) => {
  res.status(200).render('login', {
    title: 'Login to your account.',
  });
};

exports.getAccount = (req, res, next) => {
  res.status(200).render('account', {
    title: 'View your account profile.',
  });
};

exports.updateUserData = catchAsync(async (req, res, next) => {
  const updatedUser = await User.findByIdAndUpdate(
    req.user.id,
    {
      name: req.body.name,
      email: req.body.email,
    },
    {
      new: true, // get updated doc
      runValidators: true,
    },
  );
  res.status(200).render('account', {
    title: 'View your account profile.',
    user: updatedUser,
  });
});

exports.getMyTours = catchAsync(async (req, res, next) => {
  // Can be implemented using virtual populate
  // 1 ) Find all bookings
  const bookings = await Booking.find({ user: req.user.id });
  if (!bookings) return;

  // 2 ) Find tours with the returned ids
  const tourIDs = bookings.map((el) => el.tour);
  // Find the id that is in the tourIDs
  const tours = await Tour.find({ _id: { $in: tourIDs } });
  res.status(200).render('overview', {
    title: 'My Tours',
    tours,
  });
});
