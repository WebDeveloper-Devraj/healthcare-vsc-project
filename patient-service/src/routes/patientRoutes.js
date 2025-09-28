const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Patient = require("../models/Patient");

const router = express.Router();
const JWT_SECRET = "secretkey"; // later move to .env

// Register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    const existing = await Patient.findOne({ email });
    if (existing)
      return res.status(400).json({ message: "Email already registered" });

    const hashedPassword = await bcrypt.hash(password, 1);
    const patient = new Patient({
      name,
      email,
      password: hashedPassword,
      phone,
    });
    await patient.save();

    res.status(201).json({ message: "Patient registered successfully" });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error registering patient", error: err.message });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const patient = await Patient.findOne({ email });
    if (!patient) return res.status(400).json({ message: "Invalid email" });

    const isMatch = await bcrypt.compare(password, patient.password);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { id: patient._id, email: patient.email },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({ message: "Login successful", token });
  } catch (err) {
    res.status(500).json({ message: "Error logging in", error: err.message });
  }
});

// Get patient by ID
router.get("/:id", async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id).select(
      "-password"
    );
    if (!patient) return res.status(404).json({ message: "Patient not found" });

    res.json(patient);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error fetching patient", error: err.message });
  }
});

// Get all patients
router.get("/", async (req, res) => {
  try {
    const patients = await Patient.find().select("-password -__v");
    res.json(patients);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error fetching patients", error: err.message });
  }
});

module.exports = router;
