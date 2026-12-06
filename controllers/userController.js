const multer = require('multer');
const sharp = require('sharp');
const User = require('../models/userModel');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');
const factory = require('./handlerFactory');
// Configure Multer
// multer.diskStorage() is a storage engine in the multer middleware for Express.js
// that saves uploaded files directly to the server's local filesystem.
// const multerStorage = multer.diskStorage({
//   // cb => callback function (like next() in middleware)
//   // 1) Set the destination
//   destination: (req, file, cb) => {
//     cb(null, 'public/img/users');
//   },
//   // 2) Set filename
//   filename: (req, file, cb) => {
//     // user-userId-cuurentTimeStamp.ext  -> to ensure unique file names
//     // 'image/jpeg'
//     const ext = file.mimetype.split('/')[1];
//     cb(null, `user-${req.user.id}-${Date.now()}.${ext}`);
//   },
// });

// Refactored to memoryStorage for efficiency
const multerStorage = multer.memoryStorage();
// To check wether the uploaded file is an image or not
const multerFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image')) {
    cb(null, true);
  } else {
    cb(new AppError('Not an image! Please upload only images.', 400), false);
  }
};
const upload = multer({ storage: multerStorage, fileFilter: multerFilter });

// without dest it will be saved in the destination option
// const upload = multer({ dest: 'public/img/users' });

// For a single image
exports.uploadSinglePhoto = upload.single('photo');
// To resize images and make them squares
exports.resizeUserPhoto = catchAsync(async (req, res, next) => {
  if (!req.file) return next();
  // Define the filename : to use it in the updateMe route handler
  req.file.filename = `user-${req.user.id}-${Date.now()}.jpeg`;
  // convert images to jpeg
  // {quality:90 %} to reduce quality
  //Takes time and we do not want it to block the event loop.
  await sharp(req.file.buffer)
    .resize(500, 500)
    .toFormat('jpeg')
    .jpeg({ quality: 90 })
    .toFile(`public/img/users/${req.file.filename}`); // to  save it to the filesystem in the disc

  next();
});
exports.getMe = (req, res, next) => {
  req.params.id = req.user.id;
  next();
};

const filteredObj = (obj, ...allowedFields) => {
  const newObj = {};
  // looping over the object to get the matched keys
  Object.keys(obj).forEach((el) => {
    // copy the matched fields
    if (allowedFields.includes(el)) newObj[el] = obj[el];
  });
  return newObj;
};

// to make the user update his own data
exports.updateMe = catchAsync(async (req, res, next) => {
  // console.log(req.body);
  // console.log(req.file);
  // 1 - Create error if user POSTs password data.
  if (req.body.password || req.body.passwordConfirm) {
    return next(
      new AppError('You are not allowed to update your password here', 400),
    );
  }

  // 3 - Update the user document

  // new : true -> to return the updated option instead of the old one.
  // runValidators: true to validate the document
  //filtered out unwaned field names.
  const filteredBody = filteredObj(req.body, 'name', 'email');
  // Add the photo property to the object that is going tobe updated
  if (req.file) filteredBody.photo = req.file.filename;
  const updatedUser = await User.findByIdAndUpdate(req.user.id, filteredBody, {
    new: true,
    runValidators: true,
  });

  return res.status(200).json({
    status: 'success',
    message: 'Data updated successfully.',
    data: {
      user: updatedUser,
    },
  });
});

exports.deleteMe = catchAsync(async (req, res, next) => {
  await User.findByIdAndUpdate(req.user.id, { active: false });

  res.status(204).json({
    status: 'success',
    data: null,
  });
});

exports.getAllUsers = factory.getAllDocuments(User);
exports.getUser = factory.getOneDocument(User);

//The Admin can update the user from database.
//Update all data but not passwords
exports.updateUser = factory.updateDocument(User);
//The Admin can delete the user from database.
exports.deleteUser = factory.deleteDocument(User);
