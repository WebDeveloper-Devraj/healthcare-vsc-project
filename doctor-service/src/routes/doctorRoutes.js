const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Doctor = require("../models/Doctor");

const router = express.Router();
const JWT_SECRET = "secretkey"; // move to .env in production

// Register doctor
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, specialization } = req.body;
    const existing = await Doctor.findOne({ email });
    if (existing)
      return res.status(400).json({ message: "Email already registered" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const doctor = new Doctor({
      name,
      email,
      password: hashedPassword,
      specialization,
    });
    await doctor.save();

    res.status(201).json({ message: "Doctor registered successfully" });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error registering doctor", error: err.message });
  }
});

// Login doctor
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const doctor = await Doctor.findOne({ email });
    if (!doctor)
      return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, doctor.password);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { id: doctor._id, email: doctor.email },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({ message: "Login successful", token });
  } catch (err) {
    res.status(500).json({ message: "Error logging in", error: err.message });
  }
});

// Get all doctors
router.get("/", async (req, res) => {
  try {
    // exclude password from response
    const doctors = await Doctor.find().select("-password");

    res.json(doctors);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error fetching doctors", error: err.message });
  }
});

// Update availability
router.put("/:id/availability", async (req, res) => {
  try {
    let { availability } = req.body;

    // If user sends a single object instead of array, wrap it
    if (!Array.isArray(availability)) {
      availability = [availability];
    }

    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      { $set: { availability } },
      { new: true, runValidators: true }
    );

    if (!doctor) return res.status(404).json({ message: "Doctor not found" });

    res.json({ message: "Availability updated", doctor });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error updating availability", error: err.message });
  }
});

// Get doctor by ID
router.get("/:id", async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id).select("-password");
    if (!doctor) return res.status(404).json({ message: "Doctor not found" });

    res.json(doctor);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error fetching doctor", error: err.message });
  }
});

module.exports = router;
