
require("dotenv").config({ path: ".env.atlas" });

const mongoose = require("mongoose");
const User = require("../models/user");

async function checkAdmin() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from .env.atlas");
    }

    await mongoose.connect(process.env.MONGO_URI);

    const admins = await User.find({ role: "admin" })
      .select("firstName lastName email isActive");

    if (admins.length === 0) {
      console.log("No admin account found in Atlas.");
    } else {
      console.log("Admin accounts found in Atlas:");

      admins.forEach((admin) => {
        console.log({
          name: `${admin.firstName} ${admin.lastName}`,
          email: admin.email,
          isActive: admin.isActive
        });
      });
    }
  } catch (error) {
    console.log("Check failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

checkAdmin();
