require("dotenv").config();
const express = require("express");
const router = express.Router();
const transporter = require("../sendEmail"); // import transporter

// Simulate sending notification (console log)
router.post("/send", async (req, res) => {
  try {
    const { name, message, email } = req.body;

    console.log(`📢 Sending email: ${message}`);

    await transporter.sendMail({
      from: `"Contact Form" <${name}>`,
      to: process.env.OWNER_EMAIL, // restaurant owner's email
      subject: "New Message regarding appointment",
      html: `
        <h3>New Message Received</h3>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Message:</strong><br>${message}</p>
      `,
    });

    // In real system, integrate with email/SMS APIs
    res.json({ message: `Notification sent successfully` });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error sending notification", error: err.message });
  }
});

module.exports = router;
