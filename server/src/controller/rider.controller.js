import Rider from "../models/rider.model.js";
import Order from "../models/order.model.js";

export const GetRiderData = async (req, res, next) => {
  try {
    const currentUser = req.user;
    let rider = await Rider.findOne({ riderId: currentUser._id });
    if (!rider) {
      rider = await Rider.create({
        riderId: currentUser._id,
        vehicleDetails: {
          vehicleType: "Bike",
          vehicleNumber: "NOT_SET",
          vehicleModel: "Standard",
          vehicleColor: "Black",
        },
        documents: {
          drivingLicense: "NOT_SET",
          vehicleRegistrationCertificate: "NOT_SET",
          insuranceCertificate: "NOT_SET",
          aadharCard: "NOT_SET",
          panCard: "NOT_SET",
        },
        currentAddress: {
          address: "City Center",
          city: "City",
          state: "State",
          pinCode: "000000",
          country: "India",
        },
        financialDetails: {
          bankName: "NOT_SET",
          accountNumber: "NOT_SET",
          ifscCode: "NOT_SET",
        },
      });
    }

    res.status(200).json({
      message: "Rider profile fetched successfully",
      data: rider,
    });
  } catch (error) {
    console.log(error.message);
    next(error);
  }
};

export const ToggleRiderAvailability = async (req, res, next) => {
  try {
    const currentUser = req.user;
    let rider = await Rider.findOne({ riderId: currentUser._id });
    if (!rider) {
      const error = new Error("Rider profile not found");
      error.statusCode = 404;
      return next(error);
    }

    rider.isAvailable = !rider.isAvailable;
    await rider.save();

    res.status(200).json({
      message: `Rider is now ${rider.isAvailable ? "Online" : "Offline"}`,
      data: rider,
    });
  } catch (error) {
    console.log(error.message);
    next(error);
  }
};

export const GetAvailableOrdersForRider = async (req, res, next) => {
  try {
    const orders = await Order.find({
      orderStatus: { $in: ["accepted", "preparing", "ready"] },
      $or: [{ riderId: { $exists: false } }, { riderId: null }],
    })
      .populate("restaurantId", "restaurantName address city phone")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Available delivery orders fetched",
      data: orders,
    });
  } catch (error) {
    console.log(error.message);
    next(error);
  }
};

export const AcceptOrderRider = async (req, res, next) => {
  try {
    const currentUser = req.user;
    const { orderId } = req.params;

    const rider = await Rider.findOne({ riderId: currentUser._id });
    if (!rider) {
      const error = new Error("Rider profile not found");
      error.statusCode = 404;
      return next(error);
    }

    const order = await Order.findById(orderId);
    if (!order) {
      const error = new Error("Order not found");
      error.statusCode = 404;
      return next(error);
    }

    if (order.riderId) {
      const error = new Error("Order is already accepted by another rider");
      error.statusCode = 400;
      return next(error);
    }

    order.riderId = rider._id;
    order.orderStatus = "outForDelivery";
    await order.save();

    res.status(200).json({
      message: "Order accepted for delivery",
      data: order,
    });
  } catch (error) {
    console.log(error.message);
    next(error);
  }
};

export const UpdateDeliveryStatus = async (req, res, next) => {
  try {
    const currentUser = req.user;
    const { orderId } = req.params;
    const { status } = req.body;

    const validStatuses = ["pickedUp", "onTheWay", "outForDelivery", "delivered"];
    if (!validStatuses.includes(status)) {
      const error = new Error("Invalid delivery status");
      error.statusCode = 400;
      return next(error);
    }

    const rider = await Rider.findOne({ riderId: currentUser._id });
    if (!rider) {
      const error = new Error("Rider profile not found");
      error.statusCode = 404;
      return next(error);
    }

    const order = await Order.findOne({ _id: orderId, riderId: rider._id });
    if (!order) {
      const error = new Error("Order not assigned to this rider");
      error.statusCode = 404;
      return next(error);
    }

    order.orderStatus = status;
    await order.save();

    res.status(200).json({
      message: `Delivery status updated to ${status}`,
      data: order,
    });
  } catch (error) {
    console.log(error.message);
    next(error);
  }
};

export const GetRiderOrders = async (req, res, next) => {
  try {
    const currentUser = req.user;
    const rider = await Rider.findOne({ riderId: currentUser._id });
    if (!rider) {
      return res.status(200).json({ data: [] });
    }

    const orders = await Order.find({ riderId: rider._id })
      .populate("restaurantId", "restaurantName address city")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "My delivery orders fetched",
      data: orders,
    });
  } catch (error) {
    console.log(error.message);
    next(error);
  }
};
