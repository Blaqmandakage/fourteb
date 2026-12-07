
const mongoose = require("mongoose");

const guardianSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true
    },

    lastName: {
      type: String,
      required: true,
      trim: true
    },

    phone: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      lowercase: true,
      trim: true
    },

    address: {
      type: String,
      trim: true
    },

    relationship: {
      type: String,
      enum: [
        "Father",
        "Mother",
        "Uncle",
        "Aunt",
        "Grandfather",
        "Grandmother",
        "Other"
      ],
      required: true
    },
    isActive: {
  type: Boolean,
  default: true
  }
  },
  {
    timestamps: true
  }
);

const Guardian = mongoose.model("Guardian", guardianSchema);

module.exports = Guardian;
