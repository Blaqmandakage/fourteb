
require("dotenv").config();

const mongoose = require("mongoose");
const User = require("../models/user");
const hashPassword = require("../utils/hashPassword");

const createFirstAdmin = async () => {
  try {
    // Check environment variables
    const {
      MONGO_URI,
      FIRST_ADMIN_FIRST_NAME,
      FIRST_ADMIN_LAST_NAME,
      FIRST_ADMIN_EMAIL,
      FIRST_ADMIN_PHONE,
      FIRST_ADMIN_PASSWORD
    } = process.env;

    if (
      !MONGO_URI ||
      !FIRST_ADMIN_FIRST_NAME ||
      !FIRST_ADMIN_LAST_NAME ||
      !FIRST_ADMIN_EMAIL ||
      !FIRST_ADMIN_PASSWORD
    ) {
      throw new Error("Missing required admin setup variables");
    }

    // Connect to MongoDB
    await mongoose.connect(MONGO_URI);

    console.log("Database connected");

    // Check if an admin already exists
    const existingAdmin = await User.findOne({
      role: "admin"
    });

    if (existingAdmin) {
      console.log("An admin account already exists");
      return;
    }

    // Hash password
    const hashedPassword = await hashPassword(
      FIRST_ADMIN_PASSWORD
    );

    // Create first administrator
    const admin = await User.create({
      firstName: FIRST_ADMIN_FIRST_NAME,
      lastName: FIRST_ADMIN_LAST_NAME,
      email: FIRST_ADMIN_EMAIL.toLowerCase().trim(),
      phone: FIRST_ADMIN_PHONE,
      password: hashedPassword,
      role: "admin",
      isActive: true
    });

    console.log("First admin created successfully");
    console.log("Admin email:", admin.email);

  } catch (error) {
    console.error("Admin setup failed:", error.message);

  } finally {
    await mongoose.disconnect();
  }
};

createFirstAdmin();
