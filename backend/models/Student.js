const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    admissionNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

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

    otherNames: {
      type: String,
      trim: true
    },

    gender: {
      type: String,
      enum: ["Male", "Female"],
      required: true
    },

    dateOfBirth: {
      type: Date,
      required: true
    },

    currentClass: {
      type: String,
      enum: [
        "Creche",
        "Nursery 1",
        "Nursery 2",
        "Primary 1",
        "Primary 2",
        "Primary 3",
        "Primary 4",
        "Primary 5"
      ],
      required: true
    },

    classHistory: [
      {
        className: {
          type: String,
          required: true
        },
        academicSession: {
          type: String,
          required: true
        },
        startDate: {
          type: Date,
          default: Date.now
        },
        endDate: {
          type: Date,
          default: null
        }
      }
    ],

    guardianName: {
      type: String,
      required: true,
      trim: true
    },

    guardianPhone: {
      type: String,
      required: true,
      trim: true
    },

    guardianEmail: {
      type: String,
      trim: true,
      lowercase: true
    },

    studentPhoto: {
      url: {
        type: String,
        required: true
      },
      publicId: {
        type: String,
        required: true
      }
    },

    studentPDF: {
     url: {
        type: String,
        default: null
    },
    publicId: {
     type: String,
     default: null
    },
     generatedAt: {
        type: Date,
     default: null
  }
},
guardians: [
  {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Guardian"
  }
],

 isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

const Student = mongoose.model("Student", studentSchema);

module.exports = Student;