/*const express = require("express");
const nodemailer = require("nodemailer");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();
app.use(cors());
app.use(bodyParser.json());

let generatedOTP = "";

// Configure your email
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: "sroshanattur@gmail.com",
        pass: "ihxmjoqubdimwtty"
    }
});

app.post("/send-otp", async (req, res) => {
    const { email } = req.body;

    generatedOTP = Math.floor(100000 + Math.random() * 900000).toString();

    const mailOptions = {
        from: "sroshanattur@gmail.com",
        to: email,
        subject: "Your OTP Code",
        html: `
        <strong>Dear User,</strong><br><br>
        <h1>OTP Verification</h1><br>
        <h2>Copy the following OTP to verify your email address:</h2><br>

        <p>Your OTP is: ${generatedOTP}</p>
        <br><br>
        <p>If you did not request this, please ignore this email.</p>
        <p>Thank you!</p>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        res.json({ success: true });
    } catch (error) {
        res.json({ success: false, error });
    }
});

app.post("/verify-otp", (req, res) => {
    const { otp } = req.body;

    if (otp === generatedOTP) {
        res.json({ success: true });
    } else {
        res.json({ success: false });
    }
});

app.listen(5000, '0.0.0.0',() => {
    console.log("Server running on http://localhost:5000");
});*/

const express = require("express");
const nodemailer = require("nodemailer");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// Store OTPs per email (better than single variable)
let otpStore = {};

// Configure email (use environment variables)
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Send OTP
app.post("/send-otp", async (req, res) => {
    const { email } = req.body;

    const generatedOTP = Math.floor(100000 + Math.random() * 900000).toString();

    // Store OTP for that email
    otpStore[email] = generatedOTP;

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: "Your OTP Code",
        html: `
        <h2>OTP Verification</h2>
        <p>Your OTP is: <b>${generatedOTP}</b></p>
        <p>This OTP will expire in 5 minutes.</p>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        res.json({ success: true });
    } catch (error) {
        console.error(error);
        res.json({ success: false });
    }
});

// Verify OTP
app.post("/verify-otp", (req, res) => {
    const { email, otp } = req.body;

    if (otpStore[email] && otpStore[email] === otp) {
        delete otpStore[email]; // clear after success
        res.json({ success: true });
    } else {
        res.json({ success: false });
    }
});

// Root check
app.get("/", (req, res) => {
    res.send("Server running successfully");
});

// IMPORTANT for deployment
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});