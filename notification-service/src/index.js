const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const notificationRoutes = require("./routes/notificationRoutes");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Routes
app.use("/notifications", notificationRoutes);

const PORT = process.env.PORT || 5004;
app.listen(PORT, () => {
  console.log(`🚀 Notification Service running on port ${PORT}`);
});
