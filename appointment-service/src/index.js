const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");
require("dotenv").config();

const appointmentRoutes = require("./routes/appointmentRoutes");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Routes
app.use("/appointments", appointmentRoutes);

// MongoDB connection
mongoose.connect("mongodb://mongodb:27017/healthcare", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("✅ Appointment Service connected to MongoDB"))
.catch(err => console.error("❌ MongoDB connection error:", err));

const PORT = process.env.PORT || 5003;
app.listen(PORT, () => {
  console.log(`🚀 Appointment Service running on port ${PORT}`);
});
