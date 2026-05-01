import dotenv from "dotenv";
dotenv.config();

console.log("KEY_ID:", process.env.RAZORPAY_KEY_ID);
console.log("SECRET:", process.env.RAZORPAY_KEY_SECRET ? "***" : "undefined");
