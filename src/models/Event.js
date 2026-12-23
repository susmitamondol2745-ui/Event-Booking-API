const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    date: { type: Date, required: true },
    totalSeats: { type: Number, required: true, min: 1, validate: Number.isInteger },
    bookedSeats: { type: Number, default: 0, min: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Event", eventSchema);
