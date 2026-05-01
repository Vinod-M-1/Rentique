import mongoose from "mongoose";

const clothSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Please provide a title"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Please provide a description"],
    },
    category: {
      type: String,
      enum: ["wedding", "party", "casual", "formal", "traditional"],
      required: [true, "Please provide a category"],
    },
    gender: {
      type: String,
      enum: ["men", "women", "unisex"],
      default: "unisex",
    },
    pricePerDay: {
      type: Number,
      required: [true, "Please provide a price per day"],
      min: 0,
    },
    imageUrl: {
      type: String,
      required: [true, "Please provide an image URL"],
    },
    // Sizes with individual stock tracking
    sizes: [
      {
        size: {
          type: String,
          enum: ["XS", "S", "M", "L", "XL", "XXL"],
          required: true,
        },
        stock: {
          type: Number,
          required: true,
          min: 0,
          default: 1,
        },
      },
    ],
    brand: String,
    color: String,
    material: String,
    ratings: {
      average: {
        type: Number,
        default: 0,
        min: 0,
        max: 5,
      },
      count: {
        type: Number,
        default: 0,
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Index for better query performance
clothSchema.index({ category: 1, pricePerDay: 1 });

export default mongoose.model("Cloth", clothSchema);
