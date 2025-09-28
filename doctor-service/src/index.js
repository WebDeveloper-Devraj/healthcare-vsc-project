const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");
require("dotenv").config();

const doctorRoutes = require("./routes/doctorRoutes");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Routes
app.use("/doctors", doctorRoutes);

// MongoDB connection
mongoose.connect("mongodb://mongodb:27017/healthcare", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("✅ Doctor Service connected to MongoDB"))
.catch(err => console.error("❌ MongoDB connection error:", err));

const PORT = process.env.PORT || 5002;
app.listen(PORT, () => {
  console.log(`🚀 Doctor Service running on port ${PORT}`);
});
