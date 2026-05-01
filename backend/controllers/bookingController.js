import Booking from "../models/Booking.js";
import Payment from "../models/Payment.js";
import Cart from "../models/Cart.js";
import Cloth from "../models/Cloth.js";
import Razorpay from "razorpay";
import crypto from "crypto";
import nodemailer from "nodemailer";
import { checkAvailability } from "./cartController.js";

// Initialize Razorpay lazily so dotenv can load first
const getRazorpayInstance = () => {
  if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    return new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
  return null;
};

// Setup Nodemailer for emails
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

// Helper: Send email notification
const sendEmailNotification = async (email, subject, htmlContent) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: email,
      subject,
      html: htmlContent,
    });
  } catch (error) {
    console.error("Email send error:", error);
  }
};

// ============= CREATE BOOKING FROM PRODUCT DETAILS =============
export const createBooking = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      clothId,
      size,
      startDate,
      endDate,
      quantity = 1,
      deliveryAddress,
      notes,
      paymentMethod = "pay_later",
    } = req.body;

    if (!clothId || !size || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: "clothId, size, startDate and endDate are required",
      });
    }

    const parsedQty = Number(quantity);
    if (!Number.isInteger(parsedQty) || parsedQty < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be at least 1",
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (start >= end || start < today) {
      return res.status(400).json({
        success: false,
        message: "Invalid dates. Start date must be before end date and not in the past",
      });
    }

    const cloth = await Cloth.findById(clothId);
    if (!cloth) {
      return res.status(404).json({
        success: false,
        message: "Cloth not found",
      });
    }

    const sizeInfo = cloth.sizes.find((item) => item.size === size);
    if (!sizeInfo) {
      return res.status(400).json({
        success: false,
        message: "Selected size does not exist for this cloth",
      });
    }

    const isAvailable = await checkAvailability(
      clothId,
      size,
      start,
      end,
      parsedQty
    );
    if (!isAvailable) {
      return res.status(409).json({
        success: false,
        message: "Selected cloth is not available for these dates and quantity",
      });
    }

    const rentalDays = Math.max(
      1,
      Math.ceil((end - start) / (1000 * 60 * 60 * 24))
    );
    const totalPrice = cloth.pricePerDay * rentalDays * parsedQty;

    const bookingItems = [
      {
        clothId: cloth._id,
        size,
        startDate: start,
        endDate: end,
        quantity: parsedQty,
        pricePerDay: cloth.pricePerDay,
        totalPrice,
      },
    ];

    if (paymentMethod === "razorpay") {
      const razorpayInstance = getRazorpayInstance();
      if (!razorpayInstance) {
        return res.status(503).json({
          success: false,
          message: "Razorpay is not configured on server",
        });
      }

      const razorpayOrder = await razorpayInstance.orders.create({
        amount: Math.round(totalPrice * 100),
        currency: "INR",
        receipt: `rcpt_${Date.now()}`,
        notes: {
          userId,
          clothId,
        },
      });

      const booking = new Booking({
        userId,
        items: bookingItems,
        totalPrice,
        status: "pending",
        paymentStatus: "pending",
        deliveryAddress,
        notes,
      });
      await booking.save();

      await Payment.create({
        userId,
        bookingId: booking._id,
        amount: totalPrice,
        razorpayOrderId: razorpayOrder.id,
        paymentStatus: "pending",
      });

      return res.status(200).json({
        success: true,
        message: "Order created. Proceed to payment.",
        booking: {
          id: booking._id,
          razorpayOrderId: razorpayOrder.id,
          totalPrice,
          items: bookingItems,
        },
        razorpayKey: process.env.RAZORPAY_KEY_ID,
      });
    }

    // Pay-later flow
    const booking = await Booking.create({
      userId,
      items: bookingItems,
      totalPrice,
      status: "confirmed",
      paymentStatus: "pending",
      deliveryAddress,
      notes,
    });

    const targetSize = cloth.sizes.find((item) => item.size === size);
    targetSize.stock = Math.max(0, targetSize.stock - parsedQty);
    await cloth.save();

    await Payment.create({
      userId,
      bookingId: booking._id,
      amount: totalPrice,
      paymentStatus: "pending",
      paymentMethod: "pay_later",
    });

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      booking,
    });
  } catch (error) {
    console.error("Create Booking Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create booking",
      error: error.message,
    });
  }
};

// ============= CREATE BOOKING FROM CART (Generate Razorpay Order) =============
export const checkoutCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { deliveryAddress, notes, paymentMethod = "pay_later" } = req.body;

    // Get cart
    const cart = await Cart.findOne({ userId }).populate("items.clothId");
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Cart is empty",
      });
    }

    // Validate all items in cart
    let totalPrice = 0;
    for (const item of cart.items) {
      const isAvailable = await checkAvailability(
        item.clothId._id,
        item.size,
        item.startDate,
        item.endDate,
        item.quantity
      );

      if (!isAvailable) {
        return res.status(400).json({
          success: false,
          message: `${item.clothId.title} in size ${item.size} is no longer available for selected dates`,
        });
      }

      // Calculate price
      const start = new Date(item.startDate);
      const end = new Date(item.endDate);
      if (start >= end) {
        return res.status(400).json({
          success: false,
          message: `Invalid rental dates for ${item.clothId.title}`,
        });
      }

      const rentalDays = Math.max(
        1,
        Math.ceil((end - start) / (1000 * 60 * 60 * 24))
      );
      const itemPrice = item.clothId.pricePerDay * rentalDays * item.quantity;
      totalPrice += itemPrice;

      // Add itemPrice to item for booking
      item.pricePerDay = item.clothId.pricePerDay;
      item.totalPrice = itemPrice;
    }

    // Create booking payload
    const bookingItems = cart.items.map((item) => ({
      clothId: item.clothId._id,
      size: item.size,
      startDate: item.startDate,
      endDate: item.endDate,
      quantity: item.quantity,
      pricePerDay: item.clothId.pricePerDay,
      totalPrice: item.totalPrice,
    }));

    if (paymentMethod === "razorpay") {
      const razorpayInstance = getRazorpayInstance();
      if (!razorpayInstance) {
        return res.status(503).json({
          success: false,
          message: "Razorpay is not configured on server",
        });
      }
      const razorpayOrder = await razorpayInstance.orders.create({
        amount: Math.round(totalPrice * 100),
        currency: "INR",
        receipt: `rcpt_${Date.now()}`,
        notes: {
          userId,
          cartItems: cart.items.length,
        },
      });

      const booking = new Booking({
        userId,
        items: bookingItems,
        totalPrice,
        status: "pending",
        paymentStatus: "pending",
        deliveryAddress,
        notes,
      });
      await booking.save();

      await Payment.create({
        userId,
        bookingId: booking._id,
        amount: totalPrice,
        razorpayOrderId: razorpayOrder.id,
        paymentStatus: "pending",
      });

      return res.status(200).json({
        success: true,
        message: "Order created. Proceed to payment.",
        booking: {
          id: booking._id,
          razorpayOrderId: razorpayOrder.id,
          totalPrice,
          items: bookingItems,
        },
        razorpayKey: process.env.RAZORPAY_KEY_ID,
      });
    }

    // Pay-later flow for demos/local development.
    const booking = new Booking({
      userId,
      items: bookingItems,
      totalPrice,
      status: "confirmed",
      paymentStatus: "pending",
      deliveryAddress,
      notes,
    });
    await booking.save();

    for (const item of booking.items) {
      const cloth = await Cloth.findById(item.clothId);
      if (cloth) {
        const sizeIndex = cloth.sizes.findIndex((s) => s.size === item.size);
        if (sizeIndex >= 0) {
          cloth.sizes[sizeIndex].stock = Math.max(
            0,
            cloth.sizes[sizeIndex].stock - item.quantity
          );
        }
        await cloth.save();
      }
    }

    await Payment.create({
      userId,
      bookingId: booking._id,
      amount: totalPrice,
      paymentStatus: "pending",
      paymentMethod: "pay_later",
    });

    await Cart.findOneAndUpdate({ userId }, { items: [] });

    res.status(200).json({
      success: true,
      message: "Booking confirmed with pay-later option",
      booking: {
        id: booking._id,
        totalPrice,
        items: bookingItems,
      },
    });
  } catch (error) {
    console.error("Checkout Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create order",
      error: error.message,
    });
  }
};

// ============= VERIFY RAZORPAY PAYMENT =============
export const verifyPayment = async (req, res) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, bookingId } = req.body;
    const userId = req.user.id;

    // Verify signature
    const body = razorpayOrderId + "|" + razorpayPaymentId;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    if (expectedSignature !== razorpaySignature) {
      return res.status(400).json({
        success: false,
        message: "Payment verification failed",
      });
    }

    // Update booking and payment records
    const booking = await Booking.findById(bookingId).populate("items.clothId userId");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }
    if (booking.userId._id.toString() !== userId && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Unauthorized",
      });
    }

    // Update booking status
    booking.status = "confirmed";
    booking.paymentStatus = "completed";
    await booking.save();

    // Update payment record
    const payment = await Payment.findOne({ bookingId });
    if (payment) {
      payment.razorpayPaymentId = razorpayPaymentId;
      payment.razorpaySignature = razorpaySignature;
      payment.paymentStatus = "completed";
      await payment.save();
    }

    // Deduct stock from cloth items
    for (const item of booking.items) {
      const cloth = await Cloth.findById(item.clothId);
      if (cloth) {
        const sizeIndex = cloth.sizes.findIndex((s) => s.size === item.size);
        if (sizeIndex >= 0) {
          cloth.sizes[sizeIndex].stock = Math.max(
            0,
            cloth.sizes[sizeIndex].stock - item.quantity
          );
        }
        await cloth.save();
      }
    }

    // Clear cart
    await Cart.findOneAndUpdate({ userId }, { items: [] });

    // Send confirmation email
    const emailHtml = `
      <h2>Booking Confirmation 🎉</h2>
      <p>Dear ${booking.userId.name},</p>
      <p>Your booking has been confirmed!</p>
      <h3>Booking Details:</h3>
      <p>Booking ID: ${booking._id}</p>
      <p>Total Amount: ₹${booking.totalPrice}</p>
      <p>Number of Items: ${booking.items.length}</p>
      <h3>Items:</h3>
      ${booking.items.map((item) => `<p>- ${item.clothId.title} (${item.size}) - ₹${item.totalPrice}</p>`).join("")}
      <p>Thank you for booking with us! 🎊</p>
    `;

    await sendEmailNotification(
      booking.userId.email,
      "Booking Confirmation - ClothRental",
      emailHtml
    );

    res.status(200).json({
      success: true,
      message: "Payment verified and booking confirmed",
      booking: {
        id: booking._id,
        status: booking.status,
        totalPrice: booking.totalPrice,
      },
    });
  } catch (error) {
    console.error("Payment Verification Error:", error);
    res.status(500).json({
      success: false,
      message: "Payment verification failed",
      error: error.message,
    });
  }
};

// ============= GET USER BOOKINGS =============
export const getUserBookings = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status, page = 1, limit = 10 } = req.query;

    const filter = { userId };
    if (status) {
      filter.status = status;
    }

    const skip = (page - 1) * limit;

    const bookings = await Booking.find(filter)
      .populate("items.clothId")
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const totalBookings = await Booking.countDocuments(filter);

    res.status(200).json({
      success: true,
      bookings,
      pagination: {
        total: totalBookings,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(totalBookings / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error("Get Bookings Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch bookings",
      error: error.message,
    });
  }
};

// ============= GET BOOKING DETAILS =============
export const getBookingDetails = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate("items.clothId userId");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    // Check authorization
    if (booking.userId._id.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Unauthorized",
      });
    }

    res.status(200).json({
      success: true,
      booking,
    });
  } catch (error) {
    console.error("Get Booking Details Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch booking",
      error: error.message,
    });
  }
};

// ============= MARK BOOKING AS RETURNED =============
export const markAsReturned = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate("items.clothId userId");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    // Check authorization
    if (booking.userId._id.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Unauthorized",
      });
    }

    if (booking.status === "returned") {
      return res.status(400).json({
        success: false,
        message: "Booking is already returned",
      });
    }

    // Restore stock
    for (const item of booking.items) {
      const cloth = await Cloth.findById(item.clothId);
      if (cloth) {
        const sizeIndex = cloth.sizes.findIndex((s) => s.size === item.size);
        if (sizeIndex >= 0) {
          cloth.sizes[sizeIndex].stock += item.quantity;
        }
        await cloth.save();
      }
    }

    // Update booking status
    booking.status = "returned";
    await booking.save();

    // Send return confirmation email
    const emailHtml = `
      <h2>Return Confirmed ✅</h2>
      <p>Dear ${booking.userId.name},</p>
      <p>Your rental items have been marked as returned.</p>
      <p>Thank you for using ClothRental! 🎊</p>
    `;

    await sendEmailNotification(
      booking.userId.email,
      "Return Confirmation - ClothRental",
      emailHtml
    );

    res.status(200).json({
      success: true,
      message: "Booking marked as returned",
      booking,
    });
  } catch (error) {
    console.error("Mark Returned Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to mark booking as returned",
      error: error.message,
    });
  }
};

// ============= GET ALL BOOKINGS (ADMIN ONLY) =============
export const getAllBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const filter = {};
    if (status) {
      filter.status = status;
    }

    const skip = (page - 1) * limit;

    const bookings = await Booking.find(filter)
      .populate("items.clothId")
      .populate("userId", "name email")
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const totalBookings = await Booking.countDocuments(filter);

    res.status(200).json({
      success: true,
      bookings,
      pagination: {
        total: totalBookings,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(totalBookings / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error("Get All Bookings Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch bookings",
      error: error.message,
    });
  }
};

// ============= UPDATE BOOKING STATUS (ADMIN ONLY) =============
export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["pending", "confirmed", "returned", "cancelled"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status",
      });
    }

    const booking = await Booking.findById(req.params.id).populate("items.clothId");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (status === "returned" && booking.status !== "returned") {
      for (const item of booking.items) {
        const cloth = await Cloth.findById(item.clothId);
        if (cloth) {
          const sizeIndex = cloth.sizes.findIndex((s) => s.size === item.size);
          if (sizeIndex >= 0) {
            cloth.sizes[sizeIndex].stock += item.quantity;
          }
          await cloth.save();
        }
      }
    }

    booking.status = status;
    await booking.save();

    res.status(200).json({
      success: true,
      message: "Booking status updated",
      booking,
    });
  } catch (error) {
    console.error("Update Booking Status Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update booking status",
      error: error.message,
    });
  }
};
