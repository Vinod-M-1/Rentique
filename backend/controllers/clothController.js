import Cloth from "../models/Cloth.js";
import cloudinary from "cloudinary";

// Configure Cloudinary
cloudinary.v2.config({
  cloud_name: process.env.CLOUDINARY_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ============= GET ALL CLOTHES =============
export const getAllClothes = async (req, res) => {
  try {
    const { category, priceMin, priceMax, size, gender, page = 1, limit = 12, search } = req.query;

    // Build filter object
    const filter = { isActive: true };

    if (category) {
      filter.category = category;
    }

    if (gender) {
      filter.gender = gender;
    }

    if (priceMin || priceMax) {
      filter.pricePerDay = {};
      if (priceMin) filter.pricePerDay.$gte = parseFloat(priceMin);
      if (priceMax) filter.pricePerDay.$lte = parseFloat(priceMax);
    }

    if (size) {
      filter.sizes = { $elemMatch: { size, stock: { $gt: 0 } } };
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { brand: { $regex: search, $options: "i" } },
      ];
    }

    const skip = (page - 1) * limit;

    const clothes = await Cloth.find(filter)
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const totalClothes = await Cloth.countDocuments(filter);

    res.status(200).json({
      success: true,
      clothes,
      pagination: {
        total: totalClothes,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(totalClothes / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error("Get All Clothes Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch clothes",
      error: error.message,
    });
  }
};

// ============= GET SINGLE CLOTH =============
export const getClothById = async (req, res) => {
  try {
    const cloth = await Cloth.findById(req.params.id);

    if (!cloth) {
      return res.status(404).json({
        success: false,
        message: "Cloth not found",
      });
    }

    res.status(200).json({
      success: true,
      cloth,
    });
  } catch (error) {
    console.error("Get Cloth Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch cloth",
      error: error.message,
    });
  }
};

// ============= CREATE CLOTH (ADMIN ONLY) =============
export const createCloth = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      gender,
      pricePerDay,
      sizes,
      brand,
      color,
      material,
      imageUrl: imageUrlFromBody,
    } = req.body;
    let imageUrl = null;

    // Validate required fields
    if (!title || !description || !category || !pricePerDay || !sizes) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    // Upload image to Cloudinary if provided
    if (req.file) {
      try {
        const result = await cloudinary.v2.uploader.upload(req.file.path, {
          folder: "cloth-rental/clothes",
          width: 500,
          height: 600,
          crop: "fill",
        });
        imageUrl = result.secure_url;
      } catch (uploadError) {
        console.error("Cloudinary Upload Error:", uploadError);
        return res.status(400).json({
          success: false,
          message: "Failed to upload image",
          error: uploadError.message,
        });
      }
    } else if (imageUrlFromBody) {
      imageUrl = imageUrlFromBody;
    } else {
      return res.status(400).json({
        success: false,
        message: "Please upload an image or provide imageUrl",
      });
    }

    // Parse sizes array if it's a string
    let parsedSizes = sizes;
    if (typeof sizes === "string") {
      try {
        parsedSizes = JSON.parse(sizes);
      } catch (e) {
        return res.status(400).json({
          success: false,
          message: "Invalid sizes format",
        });
      }
    }

    // Create cloth
    const cloth = new Cloth({
      title,
      description,
      category,
      gender: gender || "unisex",
      pricePerDay,
      imageUrl,
      sizes: parsedSizes,
      brand,
      color,
      material,
    });

    await cloth.save();

    res.status(201).json({
      success: true,
      message: "Cloth created successfully",
      cloth,
    });
  } catch (error) {
    console.error("Create Cloth Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create cloth",
      error: error.message,
    });
  }
};

// ============= UPDATE CLOTH (ADMIN ONLY) =============
export const updateCloth = async (req, res) => {
  try {
    const { title, description, category, gender, pricePerDay, sizes, brand, color, material, imageUrl: imageUrlFromBody } = req.body;
    const cloth = await Cloth.findById(req.params.id);

    if (!cloth) {
      return res.status(404).json({
        success: false,
        message: "Cloth not found",
      });
    }

    // Handle image update
    let imageUrl = cloth.imageUrl;
    if (req.file) {
      try {
        // Delete old image
        if (cloth.imageUrl) {
          const publicId = cloth.imageUrl.split("/").pop().split(".")[0];
          await cloudinary.v2.uploader.destroy(`cloth-rental/clothes/${publicId}`);
        }

        // Upload new image
        const result = await cloudinary.v2.uploader.upload(req.file.path, {
          folder: "cloth-rental/clothes",
          width: 500,
          height: 600,
          crop: "fill",
        });
        imageUrl = result.secure_url;
      } catch (uploadError) {
        console.error("Cloudinary Upload Error:", uploadError);
        return res.status(400).json({
          success: false,
          message: "Failed to upload image",
          error: uploadError.message,
        });
      }
    }

    if (!req.file && imageUrlFromBody) {
      imageUrl = imageUrlFromBody;
    }

    // Parse sizes if it's a string
    let parsedSizes = sizes || cloth.sizes;
    if (typeof sizes === "string") {
      try {
        parsedSizes = JSON.parse(sizes);
      } catch (e) {
        parsedSizes = cloth.sizes;
      }
    }

    // Update cloth
    cloth.title = title || cloth.title;
    cloth.description = description || cloth.description;
    cloth.category = category || cloth.category;
    cloth.gender = gender || cloth.gender;
    cloth.pricePerDay = pricePerDay || cloth.pricePerDay;
    cloth.imageUrl = imageUrl;
    cloth.sizes = parsedSizes;
    cloth.brand = brand || cloth.brand;
    cloth.color = color || cloth.color;
    cloth.material = material || cloth.material;

    await cloth.save();

    res.status(200).json({
      success: true,
      message: "Cloth updated successfully",
      cloth,
    });
  } catch (error) {
    console.error("Update Cloth Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update cloth",
      error: error.message,
    });
  }
};

// ============= DELETE CLOTH (ADMIN ONLY) =============
export const deleteCloth = async (req, res) => {
  try {
    const cloth = await Cloth.findById(req.params.id);

    if (!cloth) {
      return res.status(404).json({
        success: false,
        message: "Cloth not found",
      });
    }

    // Delete image from Cloudinary
    if (cloth.imageUrl) {
      try {
        const publicId = cloth.imageUrl.split("/").pop().split(".")[0];
        await cloudinary.v2.uploader.destroy(`cloth-rental/clothes/${publicId}`);
      } catch (error) {
        console.error("Cloudinary Delete Error:", error);
      }
    }

    // Delete cloth
    await Cloth.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Cloth deleted successfully",
    });
  } catch (error) {
    console.error("Delete Cloth Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete cloth",
      error: error.message,
    });
  }
};
