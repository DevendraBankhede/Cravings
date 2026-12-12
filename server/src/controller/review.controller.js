import Review from "../models/review.model.js";
import Customer from "../models/customer.model.js";
import Restaurant from "../models/restaurant.model.js";
import Order from "../models/order.model.js";

export const AddReview = async (req, res, next) => {
  try {
    const currentUser = req.user;
    const { orderId, rating, comment } = req.body;

    if (!orderId || !rating || !comment) {
      const error = new Error("orderId, rating, and comment are required");
      error.statusCode = 400;
      return next(error);
    }

    const customer = await Customer.findOne({ customerId: currentUser._id });
    if (!customer) {
      const error = new Error("Customer profile not found");
      error.statusCode = 404;
      return next(error);
    }

    const order = await Order.findOne({ _id: orderId, customerId: customer._id });
    if (!order) {
      const error = new Error("Order not found for this customer");
      error.statusCode = 404;
      return next(error);
    }

    const newReview = await Review.create({
      restaurantId: order.restaurantId,
      customerId: customer._id,
      orderId: order._id,
      rating: Number(rating),
      comment,
    });

    order.rating = Number(rating);
    await order.save();

    // Update restaurant average rating
    const allReviews = await Review.find({ restaurantId: order.restaurantId });
    const avgRating =
      allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

    await Restaurant.findByIdAndUpdate(order.restaurantId, {
      averageRating: Math.round(avgRating * 10) / 10,
    });

    res.status(201).json({
      message: "Review submitted successfully",
      data: newReview,
    });
  } catch (error) {
    console.log(error.message);
    next(error);
  }
};

export const GetRestaurantReviews = async (req, res, next) => {
  try {
    const { restaurantId } = req.params;
    const reviews = await Review.find({ restaurantId })
      .populate({
        path: "customerId",
        populate: { path: "customerId", select: "fullName photo" },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Reviews fetched successfully",
      data: reviews,
    });
  } catch (error) {
    console.log(error.message);
    next(error);
  }
};
