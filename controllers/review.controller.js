import mongoose from 'mongoose';
import Review from '../models/review.model.js';
import Product from '../models/Product.model.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/apiError.js';

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// @desc    Create a new review for a product
// @route   POST /api/v1/products/:productId/reviews or POST /api/v1/reviews
// @access  Private (Authenticated User)
export const createReview = asyncHandler(async (req, res, next) => {
  const productId = req.params.productId || req.body.product;
  const { rating, comment } = req.body;

  if (!productId) {
    return next(new ApiError('Product ID is required', 400));
  }

  if (!isValidObjectId(productId)) {
    return next(new ApiError('Invalid Product ID format', 400));
  }

  const product = await Product.findById(productId);
  if (!product) {
    return next(new ApiError('Product not found', 404));
  }

  const existingReview = await Review.findOne({
    product: productId,
    user: req.user._id,
  });

  if (existingReview) {
    return next(new ApiError('You have already reviewed this product', 400));
  }

  const review = await Review.create({
    user: req.user._id,
    product: productId,
    rating,
    comment,
  });

  res.status(201).json({
    success: true,
    message: 'Review added successfully',
    data: review,
  });
});

// @desc    Get all reviews (or reviews for a specific product) with pagination
// @route   GET /api/v1/products/:productId/reviews or GET /api/v1/reviews
// @access  Public
export const getAllReviews = asyncHandler(async (req, res, next) => {
  const filter = {};
  const productId = req.params.productId || req.query.product;

  if (productId) {
    if (!isValidObjectId(productId)) {
      return next(new ApiError('Invalid Product ID format', 400));
    }
    filter.product = productId;
  }

  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
  const skip = (page - 1) * limit;

  const total = await Review.countDocuments(filter);

  const reviews = await Review.find(filter)
    .populate('user', 'username avatar')
    .populate('product', 'name slug')
    .sort('-createdAt')
    .skip(skip)
    .limit(limit);

  res.status(200).json({
    success: true,
    results: reviews.length,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
    data: reviews,
  });
});

// @desc    Get single review by ID
// @route   GET /api/v1/reviews/:rid
// @access  Public
export const getReviewById = asyncHandler(async (req, res, next) => {
  const reviewId = req.params.rid || req.params.id;

  if (!isValidObjectId(reviewId)) {
    return next(new ApiError('Invalid Review ID format', 400));
  }

  const review = await Review.findById(reviewId)
    .populate('user', 'username avatar')
    .populate('product', 'name slug');

  if (!review) {
    return next(new ApiError('Review not found', 404));
  }

  res.status(200).json({
    success: true,
    data: review,
  });
});

// @desc    Update user's own review
// @route   PATCH /api/v1/reviews/:rid
// @access  Private (Review Owner)
export const updateReview = asyncHandler(async (req, res, next) => {
  const reviewId = req.params.rid || req.params.id;

  if (!isValidObjectId(reviewId)) {
    return next(new ApiError('Invalid Review ID format', 400));
  }

  const review = await Review.findById(reviewId);

  if (!review) {
    return next(new ApiError('Review not found', 404));
  }

  if (review.user.toString() !== req.user._id.toString()) {
    return next(new ApiError('You are not authorized to update this review', 403));
  }

  if (req.body.rating !== undefined) review.rating = req.body.rating;
  if (req.body.comment !== undefined) review.comment = req.body.comment;

  await review.save();

  res.status(200).json({
    success: true,
    message: 'Review updated successfully',
    data: review,
  });
});

// @desc    Delete review (Owner or Admin)
// @route   DELETE /api/v1/reviews/:rid
// @access  Private (Review Owner / Admin)
export const deleteReview = asyncHandler(async (req, res, next) => {
  const reviewId = req.params.rid || req.params.id;

  if (!isValidObjectId(reviewId)) {
    return next(new ApiError('Invalid Review ID format', 400));
  }

  const review = await Review.findById(reviewId);

  if (!review) {
    return next(new ApiError('Review not found', 404));
  }

  const isOwner = review.user.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isAdmin) {
    return next(new ApiError('You are not authorized to delete this review', 403));
  }

  await Review.findByIdAndDelete(reviewId);

  res.status(200).json({
    success: true,
    message: 'Review deleted successfully',
  });
});
