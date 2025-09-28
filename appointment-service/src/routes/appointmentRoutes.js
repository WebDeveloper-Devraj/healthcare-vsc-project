const express = require("express");
const axios = require("axios");
const Appointment = require("../models/Appointment");

const router = express.Router();

// URLs for Patient and Doctor services (Docker Compose service names)
const PATIENT_SERVICE_URL = "http://patient-service:5001/patients";
const DOCTOR_SERVICE_URL = "http://doctor-service:5002/doctors";

// Book appointment
router.post("/", async (req, res) => {
  try {
    const { patientId, doctorId, day, time } = req.body;

    // Validate patient
    const patientResponse = await axios.get(
      `${PATIENT_SERVICE_URL}/${patientId}`
    );
    if (!patientResponse.data)
      return res.status(400).json({ message: "Invalid patient ID" });

    // Validate doctor
    const doctorResponse = await axios.get(`${DOCTOR_SERVICE_URL}/${doctorId}`);
    const availability = doctorResponse.data.availability || [];

    // Check availability
    const slotIndex = availability.findIndex(
      (slot) => slot.day === day && slot.from <= time && slot.to >= time
    );
    if (slotIndex === -1)
      return res
        .status(400)
        .json({ message: "Doctor not available at this time" });

    // Book appointment
    const appointment = new Appointment({ patientId, doctorId, day, time });
    await appointment.save();

    // Remove the booked slot
    availability.splice(slotIndex, 1);
    await axios.put(`${DOCTOR_SERVICE_URL}/${doctorId}/availability`, {
      availability,
    });

    // Send notification
    await axios.post("http://notification-service:5004/notifications/send", {
      name: patientResponse.data.name, // from patient service
      message: `${patientResponse.data.name}'s appointment with Dr. ${doctorResponse.data.name} 
            is confirmed for ${day} at ${time}.`,
      email: patientResponse.data.email,
    });

    res
      .status(201)
      .json({ message: "Appointment booked successfully", appointment });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error booking appointment", error: err.message });
  }
});

// Get all appointments
router.get("/", async (req, res) => {
  try {
    const appointments = await Appointment.find();
    res.json(appointments);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error fetching appointments", error: err.message });
  }
});

// Get appointments by patient
router.get("/patient/:patientId", async (req, res) => {
  try {
    const appointments = await Appointment.find({
      patientId: req.params.patientId,
    });
    res.json(appointments);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error fetching appointments", error: err.message });
  }
});

// Get appointments by doctor
router.get("/doctor/:doctorId", async (req, res) => {
  try {
    const appointments = await Appointment.find({
      doctorId: req.params.doctorId,
    });
    res.json(appointments);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error fetching appointments", error: err.message });
  }
});

module.exports = router;
