const express = require("express");
const mongoose = require("mongoose");
const Event = require("../models/Event");
const Booking = require("../models/Booking");

const router = express.Router();

// POST /api/events — create an event
router.post("/", async (req, res) => {
  try {
    const { title, date, totalSeats } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      !date ||
      Number.isNaN(Date.parse(date)) ||
      !Number.isInteger(totalSeats) ||
      totalSeats < 1
    ) {
      return res.status(400).json({
        message: "Valid title, date and positive integer totalSeats are required."
      });
    }

    const event = await Event.create({
      title: title.trim(),
      date: new Date(date),
      totalSeats
    });

    return res.status(201).json(event);
  } catch (error) {
    return res.status(500).json({ message: "Could not create event." });
  }
});

// GET /api/events — list all events
router.get("/", async (_req, res) => {
  try {
    const events = await Event.find().sort({ date: 1 });
    return res.status(200).json(events);
  } catch (error) {
    return res.status(500).json({ message: "Could not fetch events." });
  }
});

// POST /api/events/:id/book — book one seat
router.post("/:id/book", async (req, res) => {
  const { id } = req.params;
  const { name, email } = req.body;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ message: "Event not found." });
  }

  if (
    typeof name !== "string" || !name.trim() ||
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return res.status(400).json({ message: "Valid name and email are required." });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const session = await mongoose.startSession();

  try {
    let createdBooking;

    // Transaction keeps the seat count and booking record consistent.
    await session.withTransaction(async () => {
      const event = await Event.findOneAndUpdate(
        {
          _id: id,
          $expr: { $lt: ["$bookedSeats", "$totalSeats"] }
        },
        { $inc: { bookedSeats: 1 } },
        { new: true, session }
      );

      if (!event) {
        const exists = await Event.exists({ _id: id }).session(session);
        const error = new Error(exists ? "EVENT_FULL" : "EVENT_NOT_FOUND");
        throw error;
      }

      const bookings = await Booking.create(
        [{ event: id, name: name.trim(), email: normalizedEmail }],
        { session }
      );
      createdBooking = bookings[0];
    });

    return res.status(201).json({
      message: "Booking successful.",
      booking: createdBooking
    });
  } catch (error) {
    if (error.message === "EVENT_NOT_FOUND") {
      return res.status(404).json({ message: "Event not found." });
    }
    if (error.message === "EVENT_FULL") {
      return res.status(409).json({ message: "All seats are booked." });
    }
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This email has already booked this event."
      });
    }
    return res.status(500).json({ message: "Could not complete booking." });
  } finally {
    await session.endSession();
  }
});

module.exports = router;
