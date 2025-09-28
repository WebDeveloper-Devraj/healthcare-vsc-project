const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");
require("dotenv").config();

const patientRoutes = require("./routes/patientRoutes");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Routes
app.use("/patients", patientRoutes);

// MongoDB connection (Docker: service name `mongodb`)
mongoose
  .connect("mongodb://mongodb:27017/healthcare", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ Patient Service connected to MongoDB"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`🚀 Patient Service running on port ${PORT}`);
});
