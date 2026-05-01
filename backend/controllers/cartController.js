import Cart from "../models/Cart.js";
import Cloth from "../models/Cloth.js";

// Helper function: Check availability for a cloth+size during date range
const checkAvailability = async (
  clothId,
  size,
  startDate,
  endDate,
  requestedQty = 1,
  excludeBookingId = null
) => {
  const Booking = (await import("../models/Booking.js")).default;
  const cloth = await Cloth.findById(clothId).select("sizes");

  if (!cloth) {
    return false;
  }

  const sizeInfo = cloth.sizes.find((s) => s.size === size);
  if (!sizeInfo || sizeInfo.stock <= 0) {
    return false;
  }

  // Find overlapping active bookings for this item/size.
  const query = {
    status: { $in: ["pending", "confirmed"] },
    items: {
      $elemMatch: {
        clothId,
        size,
        startDate: { $lt: new Date(endDate) },
        endDate: { $gt: new Date(startDate) },
      },
    },
  };

  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  const overlappingBookings = await Booking.find(query).select("items");
  let alreadyBookedQty = 0;

  for (const booking of overlappingBookings) {
    for (const item of booking.items) {
      const isSameItem =
        item.clothId.toString() === clothId.toString() && item.size === size;
      const isOverlapping =
        new Date(item.startDate) < new Date(endDate) &&
        new Date(item.endDate) > new Date(startDate);

      if (isSameItem && isOverlapping) {
        alreadyBookedQty += item.quantity;
      }
    }
  }

  const availableQty = sizeInfo.stock - alreadyBookedQty;
  return availableQty >= requestedQty;
};

// ============= GET CART =============
export const getCart = async (req, res) => {
  try {
    const userId = req.user.id;

    let cart = await Cart.findOne({ userId }).populate("items.clothId");

    if (!cart) {
      return res.status(200).json({
        success: true,
        message: "Cart is empty",
        cart: { items: [], totalItems: 0 },
      });
    }

    // Remove expired items
    cart.items = cart.items.filter((item) => {
      const rentalDays = Math.ceil(
        (new Date(item.endDate) - new Date(item.startDate)) / (1000 * 60 * 60 * 24)
      );
      return rentalDays > 0;
    });

    await cart.save();

    const totalItems = cart.items.length;

    res.status(200).json({
      success: true,
      cart,
      totalItems,
    });
  } catch (error) {
    console.error("Get Cart Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch cart",
      error: error.message,
    });
  }
};

// ============= ADD TO CART =============
export const addToCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { clothId, size, startDate, endDate, quantity = 1 } = req.body;

    // Validation
    if (!clothId || !size || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    // Check if cloth exists
    const cloth = await Cloth.findById(clothId);
    if (!cloth) {
      return res.status(404).json({
        success: false,
        message: "Cloth not found",
      });
    }

    // Check if size is available
    const sizeObj = cloth.sizes.find((s) => s.size === size);
    if (!sizeObj || sizeObj.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Size ${size} not available in required quantity`,
      });
    }

    // Validate dates
    const start = new Date(startDate);
    const end = new Date(endDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (start >= end || start < today) {
      return res.status(400).json({
        success: false,
        message: "Invalid dates. Start date must be before end date and in the future",
      });
    }

    // Find or create cart
    let cart = await Cart.findOne({ userId });
    if (!cart) {
      cart = new Cart({ userId, items: [] });
    }

    // Check if item already in cart
    const existingItem = cart.items.find(
      (item) =>
        item.clothId.toString() === clothId &&
        item.size === size &&
        item.startDate.getTime() === start.getTime() &&
        item.endDate.getTime() === end.getTime()
    );

    const requestedQty = existingItem ? existingItem.quantity + quantity : quantity;
    const isAvailable = await checkAvailability(
      clothId,
      size,
      start,
      end,
      requestedQty
    );

    if (!isAvailable) {
      return res.status(400).json({
        success: false,
        message: "This size is not available in the selected quantity for these dates",
      });
    }

    if (existingItem) {
      existingItem.quantity = requestedQty;
    } else {
      cart.items.push({
        clothId,
        size,
        startDate: start,
        endDate: end,
        quantity,
      });
    }

    await cart.save();

    res.status(200).json({
      success: true,
      message: "Item added to cart successfully",
      cart,
    });
  } catch (error) {
    console.error("Add to Cart Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to add item to cart",
      error: error.message,
    });
  }
};

// ============= UPDATE CART ITEM =============
export const updateCartItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const { itemId } = req.params;
    const { quantity, startDate, endDate } = req.body;

    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    const item = cart.items.find((i) => i._id.toString() === itemId);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Item not found in cart",
      });
    }

    // If dates changed, check availability again
    if (startDate && endDate) {
      const isAvailable = await checkAvailability(item.clothId, item.size, startDate, endDate, quantity || item.quantity);
      if (!isAvailable) {
        return res.status(400).json({
          success: false,
          message: "Not available for the new dates",
        });
      }
      item.startDate = new Date(startDate);
      item.endDate = new Date(endDate);
    }

    if (quantity) {
      item.quantity = quantity;
    }

    await cart.save();

    res.status(200).json({
      success: true,
      message: "Cart item updated successfully",
      cart,
    });
  } catch (error) {
    console.error("Update Cart Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update cart",
      error: error.message,
    });
  }
};

// ============= REMOVE FROM CART =============
export const removeFromCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { itemId } = req.params;

    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    cart.items = cart.items.filter((i) => i._id.toString() !== itemId);
    await cart.save();

    res.status(200).json({
      success: true,
      message: "Item removed from cart successfully",
      cart,
    });
  } catch (error) {
    console.error("Remove from Cart Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to remove item from cart",
      error: error.message,
    });
  }
};

// ============= CLEAR CART =============
export const clearCart = async (req, res) => {
  try {
    const userId = req.user.id;

    await Cart.findOneAndUpdate({ userId }, { items: [] });

    res.status(200).json({
      success: true,
      message: "Cart cleared successfully",
    });
  } catch (error) {
    console.error("Clear Cart Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to clear cart",
      error: error.message,
    });
  }
};

// ============= CHECK AVAILABILITY =============
export const checkDateAvailability = async (req, res) => {
  try {
    const { clothId, size, startDate, endDate } = req.query;

    if (!clothId || !size || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    const requestedQty = Number(req.query.quantity || 1);
    const isAvailable = await checkAvailability(clothId, size, startDate, endDate, requestedQty);

    res.status(200).json({
      success: true,
      available: isAvailable,
    });
  } catch (error) {
    console.error("Check Availability Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to check availability",
      error: error.message,
    });
  }
};

export { checkAvailability };
