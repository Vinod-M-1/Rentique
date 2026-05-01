import mongoose from "mongoose";
import bcryptjs from "bcryptjs";
import dotenv from "dotenv";
import User from "../models/User.js";
import Cloth from "../models/Cloth.js";
import Booking from "../models/Booking.js";
import connectDB from "../config/db.js";

dotenv.config();

const sampleUsers = [
  { name: "Admin User", email: "admin@clothrental.com", password: "admin123456", role: "admin", phone: "9999999999", address: { street: "123 Admin Lane", city: "Admin City", state: "AS", zipCode: "110001", country: "India" } },
  { name: "John Doe", email: "john@example.com", password: "password123", role: "user", phone: "9876543210", address: { street: "456 User Street", city: "Mumbai", state: "MH", zipCode: "400001", country: "India" } },
  { name: "Jane Smith", email: "jane@example.com", password: "password123", role: "user", phone: "9123456789", address: { street: "789 Customer Ave", city: "Delhi", state: "DL", zipCode: "110001", country: "India" } },
  { name: "Alice Johnson", email: "alice@example.com", password: "password123", role: "user", phone: "9987654321" },
  { name: "Bob Wilson", email: "bob@example.com", password: "password123", role: "user", phone: "9234567890" },
];

const sampleClothes = [
  // ── WEDDING ──
  {
    title: "Women's Royal Bridal Lehenga",
    description: "Premium bridal lehenga with intricate gold embroidery, worn by Indian brides at grand wedding ceremonies.",
    category: "wedding", gender: "women", pricePerDay: 3200,
    imageUrl: "https://images.pexels.com/photos/29370686/pexels-photo-29370686.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sizes: [{ size: "XS", stock: 2 }, { size: "S", stock: 4 }, { size: "M", stock: 4 }, { size: "L", stock: 2 }],
    brand: "Zari Couture", color: "Maroon Gold", material: "Silk Brocade",
  },
  {
    title: "Women's Designer Wedding Saree",
    description: "Elegant Banarasi silk saree in rose pink, styled for wedding ceremonies and receptions.",
    category: "wedding", gender: "women", pricePerDay: 2200,
    imageUrl: "https://images.pexels.com/photos/29133464/pexels-photo-29133464.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sizes: [{ size: "XS", stock: 3 }, { size: "S", stock: 5 }, { size: "M", stock: 5 }],
    brand: "Riwaayat Studio", color: "Rose Pink", material: "Banarasi Silk",
  },
  {
    title: "Women's Rajputi Poshak Set",
    description: "Rajasthani Rajputi poshak in red and green with festive detailing for wedding occasions.",
    category: "wedding", gender: "women", pricePerDay: 1900,
    imageUrl: "https://images.pexels.com/photos/30889654/pexels-photo-30889654.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sizes: [{ size: "XS", stock: 2 }, { size: "S", stock: 3 }, { size: "M", stock: 4 }, { size: "L", stock: 2 }],
    brand: "Rajgharana Roots", color: "Red Green", material: "Georgette Silk",
  },
  {
    title: "Women's Velvet Bridal Gown",
    description: "Deep maroon velvet bridal gown with embellished neckline for a regal wedding look.",
    category: "wedding", gender: "women", pricePerDay: 2800,
    imageUrl: "https://images.pexels.com/photos/1024993/pexels-photo-1024993.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sizes: [{ size: "XS", stock: 2 }, { size: "S", stock: 3 }, { size: "M", stock: 3 }, { size: "L", stock: 2 }],
    brand: "Velvet Bride", color: "Deep Maroon", material: "Velvet",
  },
  {
    title: "Men's Embroidered Sherwani",
    description: "Classic ivory sherwani with gold thread embroidery for Indian grooms and wedding guests.",
    category: "wedding", gender: "men", pricePerDay: 2800,
    imageUrl: "https://images.pexels.com/photos/6311599/pexels-photo-6311599.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sizes: [{ size: "S", stock: 2 }, { size: "M", stock: 4 }, { size: "L", stock: 4 }, { size: "XL", stock: 3 }],
    brand: "Shaadi Couture", color: "Ivory Gold", material: "Brocade Silk",
  },
  {
    title: "Men's Wedding Kurta Pajama",
    description: "Elegant embroidered silk kurta pajama in royal blue for sangeet and wedding events.",
    category: "wedding", gender: "men", pricePerDay: 1800,
    imageUrl: "https://images.pexels.com/photos/7897429/pexels-photo-7897429.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sizes: [{ size: "S", stock: 3 }, { size: "M", stock: 5 }, { size: "L", stock: 4 }, { size: "XL", stock: 3 }],
    brand: "Noor Ethnic", color: "Royal Blue", material: "Cotton Silk",
  },
  {
    title: "Men's Festive Jodhpuri Suit",
    description: "Tailored Jodhpuri bandhgala suit in deep teal for grooms and wedding guests.",
    category: "wedding", gender: "men", pricePerDay: 2400,
    imageUrl: "https://images.pexels.com/photos/6765164/pexels-photo-6765164.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sizes: [{ size: "S", stock: 2 }, { size: "M", stock: 4 }, { size: "L", stock: 3 }, { size: "XL", stock: 2 }],
    brand: "Sher Heritage", color: "Teal Gold", material: "Jacquard",
  },
  {
    title: "Unisex Indo-Western Bandhgala",
    description: "Versatile Indo-Western bandhgala jacket in black and gold, suitable for all genders at weddings.",
    category: "wedding", gender: "unisex", pricePerDay: 1600,
    imageUrl: "https://images.pexels.com/photos/6311392/pexels-photo-6311392.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sizes: [{ size: "S", stock: 3 }, { size: "M", stock: 5 }, { size: "L", stock: 5 }, { size: "XL", stock: 3 }],
    brand: "FusionWear", color: "Black Gold", material: "Silk Blend",
  },

  // ── PARTY ──
  {
    title: "Women's Sequin Party Gown",
    description: "High-shine silver sequin gown for cocktail nights and festive celebrations.",
    category: "party", gender: "women", pricePerDay: 1700,
    imageUrl: "https://images.pexels.com/photos/13330459/pexels-photo-13330459.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sizes: [{ size: "XS", stock: 3 }, { size: "S", stock: 4 }, { size: "M", stock: 5 }, { size: "L", stock: 3 }],
    brand: "Night Muse", color: "Silver", material: "Sequined Mesh",
  },
  {
    title: "Women's Emerald Party Dress",
    description: "Sleek emerald green satin dress for evening parties and celebrations.",
    category: "party", gender: "women", pricePerDay: 1500,
    imageUrl: "https://images.pexels.com/photos/13577766/pexels-photo-13577766.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sizes: [{ size: "XS", stock: 2 }, { size: "S", stock: 5 }, { size: "M", stock: 5 }, { size: "L", stock: 3 }],
    brand: "Velvet Hour", color: "Emerald Green", material: "Satin Blend",
  },
  {
    title: "Women's Red Cocktail Dress",
    description: "Bold red cocktail dress with structured silhouette, perfect for parties and events.",
    category: "party", gender: "women", pricePerDay: 1400,
    imageUrl: "https://images.pexels.com/photos/1375849/pexels-photo-1375849.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sizes: [{ size: "XS", stock: 3 }, { size: "S", stock: 4 }, { size: "M", stock: 4 }, { size: "L", stock: 2 }],
    brand: "Scarlet Edit", color: "Red", material: "Crepe",
  },
  {
    title: "Men's Party Blazer Look",
    description: "Stylish olive-black party blazer for men, ideal for evening functions.",
    category: "party", gender: "men", pricePerDay: 1600,
    imageUrl: "https://images.pexels.com/photos/9405396/pexels-photo-9405396.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sizes: [{ size: "S", stock: 2 }, { size: "M", stock: 4 }, { size: "L", stock: 4 }, { size: "XL", stock: 3 }],
    brand: "Afterdark Menswear", color: "Olive Black", material: "Poly Wool",
  },
  {
    title: "Men's Navy Party Suit",
    description: "Sharp navy blue formal suit for parties and corporate events.",
    category: "party", gender: "men", pricePerDay: 1900,
    imageUrl: "https://images.pexels.com/photos/3756985/pexels-photo-3756985.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sizes: [{ size: "S", stock: 2 }, { size: "M", stock: 5 }, { size: "L", stock: 4 }, { size: "XL", stock: 2 }],
    brand: "Blue Label", color: "Navy Blue", material: "Wool Blend",
  },
  {
    title: "Unisex Velvet Party Blazer",
    description: "Luxurious deep purple velvet blazer, a show-stopper for any party, worn by all genders.",
    category: "party", gender: "unisex", pricePerDay: 1300,
    imageUrl: "https://images.pexels.com/photos/3622608/pexels-photo-3622608.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sizes: [{ size: "S", stock: 3 }, { size: "M", stock: 5 }, { size: "L", stock: 4 }, { size: "XL", stock: 2 }],
    brand: "Purple Reign", color: "Deep Purple", material: "Velvet",
  },

  // ── CASUAL ──
  {
    title: "Women's Casual Denim Jacket",
    description: "Classic denim jacket for day-out and casual street styling.",
    category: "casual", gender: "women", pricePerDay: 600,
    imageUrl: "https://images.pexels.com/photos/2475263/pexels-photo-2475263.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sizes: [{ size: "XS", stock: 4 }, { size: "S", stock: 6 }, { size: "M", stock: 6 }, { size: "L", stock: 4 }],
    brand: "Street Loom", color: "Denim Blue", material: "Denim",
  },
  {
    title: "Women's Casual City Dress",
    description: "Modern smart-casual dress for brunch and day events.",
    category: "casual", gender: "women", pricePerDay: 700,
    imageUrl: "https://images.pexels.com/photos/16478894/pexels-photo-16478894.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sizes: [{ size: "XS", stock: 3 }, { size: "S", stock: 5 }, { size: "M", stock: 5 }, { size: "L", stock: 3 }],
    brand: "Mode City", color: "Blue", material: "Crepe",
  },
  {
    title: "Women's Boho Maxi Dress",
    description: "Flowy boho-style maxi dress with floral print, perfect for festivals and casual outings.",
    category: "casual", gender: "women", pricePerDay: 750,
    imageUrl: "https://images.pexels.com/photos/3622614/pexels-photo-3622614.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sizes: [{ size: "XS", stock: 3 }, { size: "S", stock: 4 }, { size: "M", stock: 5 }, { size: "L", stock: 3 }],
    brand: "Boho Soul", color: "Floral Multicolor", material: "Rayon",
  },
  {
    title: "Men's Casual Denim Layer",
    description: "Relaxed denim and streetwear look for casual comfort.",
    category: "casual", gender: "men", pricePerDay: 650,
    imageUrl: "https://images.pexels.com/photos/5721276/pexels-photo-5721276.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sizes: [{ size: "S", stock: 3 }, { size: "M", stock: 5 }, { size: "L", stock: 5 }, { size: "XL", stock: 3 }],
    brand: "Urban Native", color: "Blue Orange", material: "Denim Cotton",
  },
  {
    title: "Men's Smart Casual Shirt Set",
    description: "Crisp oxford shirt and chinos combo for smart-casual occasions.",
    category: "casual", gender: "men", pricePerDay: 550,
    imageUrl: "https://images.pexels.com/photos/1043474/pexels-photo-1043474.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sizes: [{ size: "S", stock: 4 }, { size: "M", stock: 6 }, { size: "L", stock: 5 }, { size: "XL", stock: 3 }],
    brand: "Easy Sunday", color: "Light Blue White", material: "Cotton",
  },
  {
    title: "Unisex Oversized Hoodie",
    description: "Premium oversized cotton hoodie in sage green — gender-neutral everyday comfort.",
    category: "casual", gender: "unisex", pricePerDay: 450,
    imageUrl: "https://images.pexels.com/photos/7679720/pexels-photo-7679720.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sizes: [{ size: "S", stock: 5 }, { size: "M", stock: 8 }, { size: "L", stock: 7 }, { size: "XL", stock: 5 }],
    brand: "Chill Basics", color: "Sage Green", material: "Heavy Cotton",
  },

  // ── FORMAL ──
  {
    title: "Men's Formal Black Suit",
    description: "Classic tailored black two-piece suit for formal events and black-tie occasions.",
    category: "formal", gender: "men", pricePerDay: 2100,
    imageUrl: "https://images.pexels.com/photos/17953311/pexels-photo-17953311.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sizes: [{ size: "S", stock: 2 }, { size: "M", stock: 4 }, { size: "L", stock: 4 }, { size: "XL", stock: 3 }, { size: "XXL", stock: 2 }],
    brand: "Monarch Tailoring", color: "Black", material: "Poly Viscose",
  },
  {
    title: "Men's Charcoal Business Suit",
    description: "Slim-fit charcoal grey business suit, ideal for boardroom meetings and formal dinners.",
    category: "formal", gender: "men", pricePerDay: 1900,
    imageUrl: "https://images.pexels.com/photos/1342609/pexels-photo-1342609.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sizes: [{ size: "S", stock: 3 }, { size: "M", stock: 5 }, { size: "L", stock: 4 }, { size: "XL", stock: 2 }],
    brand: "Boardroom Elite", color: "Charcoal Grey", material: "Wool Blend",
  },
  {
    title: "Women's Formal Evening Gown",
    description: "Elegant deep purple satin gown for black-tie functions and formal dinners.",
    category: "formal", gender: "women", pricePerDay: 2300,
    imageUrl: "https://images.pexels.com/photos/18332276/pexels-photo-18332276.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sizes: [{ size: "XS", stock: 2 }, { size: "S", stock: 4 }, { size: "M", stock: 4 }, { size: "L", stock: 3 }],
    brand: "Aster Luxe", color: "Deep Purple", material: "Satin",
  },
  {
    title: "Women's Formal Power Blazer",
    description: "Structured white blazer for corporate presentations and formal events.",
    category: "formal", gender: "women", pricePerDay: 1400,
    imageUrl: "https://images.pexels.com/photos/3769747/pexels-photo-3769747.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sizes: [{ size: "XS", stock: 3 }, { size: "S", stock: 4 }, { size: "M", stock: 5 }, { size: "L", stock: 3 }],
    brand: "Boardroom Edit", color: "White", material: "Wool Blend",
  },
  {
    title: "Unisex Formal Trench Coat",
    description: "Timeless beige trench coat — a wardrobe essential worn by all genders for formal occasions.",
    category: "formal", gender: "unisex", pricePerDay: 1100,
    imageUrl: "https://images.pexels.com/photos/2220316/pexels-photo-2220316.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sizes: [{ size: "S", stock: 3 }, { size: "M", stock: 5 }, { size: "L", stock: 5 }, { size: "XL", stock: 3 }],
    brand: "ClassicLane", color: "Beige", material: "Cotton Gabardine",
  },

  // ── TRADITIONAL ──
  {
    title: "Women's Traditional Rajasthani Saree",
    description: "Vibrant yellow-red Rajasthani saree with traditional block-print border.",
    category: "traditional", gender: "women", pricePerDay: 1400,
    imageUrl: "https://images.pexels.com/photos/30889618/pexels-photo-30889618.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sizes: [{ size: "XS", stock: 3 }, { size: "S", stock: 5 }, { size: "M", stock: 5 }, { size: "L", stock: 3 }],
    brand: "Parampara Edit", color: "Yellow Red", material: "Cotton Silk",
  },
  {
    title: "Women's Traditional Anarkali Suit",
    description: "Floor-length Anarkali with floral embroidery and dupatta — a classic Indian ethnic look.",
    category: "traditional", gender: "women", pricePerDay: 1600,
    imageUrl: "https://images.pexels.com/photos/6311635/pexels-photo-6311635.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sizes: [{ size: "XS", stock: 2 }, { size: "S", stock: 4 }, { size: "M", stock: 4 }, { size: "L", stock: 3 }],
    brand: "Anaya Ethnic", color: "Teal Gold", material: "Georgette",
  },
  {
    title: "Women's Patola Silk Saree",
    description: "Heritage double-ikat Patola silk saree in rich jewel tones from Gujarat.",
    category: "traditional", gender: "women", pricePerDay: 1800,
    imageUrl: "https://images.pexels.com/photos/6311640/pexels-photo-6311640.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sizes: [{ size: "XS", stock: 2 }, { size: "S", stock: 4 }, { size: "M", stock: 4 }, { size: "L", stock: 2 }],
    brand: "Heritage Weaves", color: "Red Blue", material: "Patola Silk",
  },
  {
    title: "Men's Traditional Rajputi Angrakha",
    description: "Rajputi angrakha with saffron embroidery for festive ceremonies.",
    category: "traditional", gender: "men", pricePerDay: 1700,
    imageUrl: "https://images.pexels.com/photos/20026379/pexels-photo-20026379.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sizes: [{ size: "S", stock: 2 }, { size: "M", stock: 4 }, { size: "L", stock: 4 }, { size: "XL", stock: 3 }, { size: "XXL", stock: 2 }],
    brand: "Raj Darbar", color: "Red Saffron", material: "Silk Blend",
  },
  {
    title: "Men's Traditional Dhoti Kurta",
    description: "White and gold dhoti kurta set for pujas and traditional ceremonies.",
    category: "traditional", gender: "men", pricePerDay: 900,
    imageUrl: "https://images.pexels.com/photos/8377987/pexels-photo-8377987.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sizes: [{ size: "S", stock: 3 }, { size: "M", stock: 5 }, { size: "L", stock: 5 }, { size: "XL", stock: 3 }],
    brand: "Puja Wears", color: "White Gold", material: "Cotton",
  },
  {
    title: "Unisex Nehru Jacket",
    description: "Elegant silk Nehru jacket in bottle green — versatile traditional wear for all genders.",
    category: "traditional", gender: "unisex", pricePerDay: 800,
    imageUrl: "https://images.pexels.com/photos/6311386/pexels-photo-6311386.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sizes: [{ size: "S", stock: 4 }, { size: "M", stock: 6 }, { size: "L", stock: 5 }, { size: "XL", stock: 3 }],
    brand: "Heritage Craft", color: "Bottle Green", material: "Dupion Silk",
  },
];

const seedDatabase = async () => {
  try {
    console.log("🌱 Starting database seeding...");
    await connectDB();
    console.log("✅ Connected to database");

    await User.deleteMany({});
    await Cloth.deleteMany({});
    await Booking.deleteMany({});
    console.log("🗑️  Cleared existing data");

    const hashedUsers = await Promise.all(
      sampleUsers.map(async (user) => {
        const salt = await bcryptjs.genSalt(10);
        return { ...user, password: await bcryptjs.hash(user.password, salt) };
      })
    );
    const createdUsers = await User.insertMany(hashedUsers);
    console.log(`👥 Created ${createdUsers.length} users`);

    const createdClothes = await Cloth.insertMany(sampleClothes);
    console.log(`👗 Created ${createdClothes.length} cloth items`);

    const sampleBookings = [
      {
        userId: createdUsers[1]._id,
        items: [{ clothId: createdClothes[0]._id, size: "M", startDate: new Date(Date.now() + 7 * 86400000), endDate: new Date(Date.now() + 9 * 86400000), quantity: 1, pricePerDay: 3200, totalPrice: 6400 }],
        totalPrice: 6400, status: "confirmed", paymentStatus: "completed", deliveryAddress: createdUsers[1].address,
      },
      {
        userId: createdUsers[2]._id,
        items: [{ clothId: createdClothes[8]._id, size: "S", startDate: new Date(Date.now() + 14 * 86400000), endDate: new Date(Date.now() + 16 * 86400000), quantity: 1, pricePerDay: 1700, totalPrice: 3400 }],
        totalPrice: 3400, status: "confirmed", paymentStatus: "completed", deliveryAddress: createdUsers[2].address,
      },
    ];
    const createdBookings = await Booking.insertMany(sampleBookings);
    console.log(`📅 Created ${createdBookings.length} bookings`);

    console.log(`
╔════════════════════════════════════════════╗
║   🎉 Seeding Complete!                     ║
╠════════════════════════════════════════════╣
║   Users: ${createdUsers.length}  |  Clothes: ${createdClothes.length}  |  Bookings: ${createdBookings.length}      ║
╠════════════════════════════════════════════╣
║   Admin: admin@clothrental.com / admin123456 ║
║   User:  john@example.com / password123    ║
╚════════════════════════════════════════════╝`);
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding Error:", error);
    process.exit(1);
  }
};

seedDatabase();
