import User from "../models/User.js";
import Booking from "../models/Booking.js";
import Cloth from "../models/Cloth.js";
import Payment from "../models/Payment.js";

// ============= GET DASHBOARD STATS =============
export const getDashboardStats = async (req, res) => {
  try {
    // Total Users
    const totalUsers = await User.countDocuments({ role: "user" });

    // Total Bookings
    const totalBookings = await Booking.countDocuments();

    // Confirmed Bookings
    const confirmedBookings = await Booking.countDocuments({ status: "confirmed" });

    // Returned Bookings
    const returnedBookings = await Booking.countDocuments({ status: "returned" });

    // Total Revenue (sum of completed payments)
    const revenueResult = await Payment.aggregate([
      { $match: { paymentStatus: "completed" } },
      { $group: { _id: null, totalRevenue: { $sum: "$amount" } } },
    ]);

    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

    // Total Cloth Items
    const totalClothes = await Cloth.countDocuments({ isActive: true });

    // Monthly Revenue (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyRevenue = await Payment.aggregate([
      {
        $match: {
          paymentStatus: "completed",
          createdAt: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          revenue: { $sum: "$amount" },
          bookings: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    // Monthly Bookings
    const monthlyBookings = await Booking.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    // Recent Bookings
    const recentBookings = await Booking.find()
      .populate("userId", "name email")
      .populate("items.clothId", "title")
      .sort({ createdAt: -1 })
      .limit(5);

    // Top Performing Clothes
    const topClothes = await Booking.aggregate([
      { $unwind: "$items" },
      { $group: { _id: "$items.clothId", bookings: { $sum: 1 } } },
      { $sort: { bookings: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "clothes",
          localField: "_id",
          foreignField: "_id",
          as: "clothDetails",
        },
      },
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalBookings,
        confirmedBookings,
        returnedBookings,
        totalRevenue,
        totalClothes,
      },
      trends: {
        monthlyRevenue,
        monthlyBookings,
      },
      recentBookings,
      topClothes,
    });
  } catch (error) {
    console.error("Get Dashboard Stats Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard stats",
      error: error.message,
    });
  }
};

// ============= GET INVENTORY REPORT =============
export const getInventoryReport = async (req, res) => {
  try {
    const clothes = await Cloth.find({ isActive: true }).select("title sizes pricePerDay");

    const inventoryReport = clothes.map((cloth) => ({
      id: cloth._id,
      title: cloth.title,
      pricePerDay: cloth.pricePerDay,
      totalStock: cloth.sizes.reduce((sum, size) => sum + size.stock, 0),
      sizes: cloth.sizes,
    }));

    res.status(200).json({
      success: true,
      inventory: inventoryReport,
      total: inventoryReport.length,
    });
  } catch (error) {
    console.error("Get Inventory Report Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch inventory report",
      error: error.message,
    });
  }
};

// ============= GET USER ANALYTICS =============
export const getUserAnalytics = async (req, res) => {
  try {
    // Total Users Over Time
    const userGrowth = await User.aggregate([
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          newUsers: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    // Active Users (users with confirmed bookings)
    const activeUsers = await Booking.aggregate([
      { $match: { status: "confirmed" } },
      { $group: { _id: "$userId" } },
      { $count: "total" },
    ]);

    // Top Customers
    const topCustomers = await Booking.aggregate([
      { $group: { _id: "$userId", totalSpent: { $sum: "$totalPrice" }, bookingCount: { $sum: 1 } } },
      { $sort: { totalSpent: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "userDetails",
        },
      },
    ]);

    res.status(200).json({
      success: true,
      analytics: {
        userGrowth,
        activeUsersCount: activeUsers[0]?.total || 0,
        topCustomers: topCustomers.map((customer) => ({
          id: customer._id,
          name: customer.userDetails[0]?.name,
          email: customer.userDetails[0]?.email,
          totalSpent: customer.totalSpent,
          bookingCount: customer.bookingCount,
        })),
      },
    });
  } catch (error) {
    console.error("Get User Analytics Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch user analytics",
      error: error.message,
    });
  }
};

// ============= UPDATE CLOTH AVAILABILITY =============
export const updateClothAvailability = async (req, res) => {
  try {
    const { sizes } = req.body;

    if (!sizes || !Array.isArray(sizes)) {
      return res.status(400).json({
        success: false,
        message: "Please provide sizes array",
      });
    }

    const cloth = await Cloth.findByIdAndUpdate(
      req.params.id,
      { sizes },
      { new: true }
    );

    if (!cloth) {
      return res.status(404).json({
        success: false,
        message: "Cloth not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Availability updated successfully",
      cloth,
    });
  } catch (error) {
    console.error("Update Availability Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update availability",
      error: error.message,
    });
  }
};
