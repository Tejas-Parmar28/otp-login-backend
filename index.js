const express = require("express");
const axios = require("axios");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

app.post("/send-otp", async (req, res) => {
  const { mobile } = req.body;

  if (!mobile || mobile.length !== 10) {
    return res.status(400).json({ message: "Invalid mobile number" });
  }

  try {
    const response = await axios.get(
      `https://2factor.in/API/V1/${process.env.TWO_FACTOR_API_KEY}/SMS/${mobile}/AUTOGEN/OTP1`
    );

    res.json({
      success: true,
      sessionId: response.data.Details,
    });
  } catch (error) {
    res.status(500).json({ message: "OTP send failed" });
  }
});

app.post("/send-whatsapp-otp", async (req, res) => {
  const { mobile } = req.body;

  try {
    const response = await fetch(
      "https://adminapis.backendprod.com/lms_campaign/api/whatsapp/template/1vyr63f7gt/process",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          receiver: mobile,
          values: {
            "1": "123456", // OTP or dynamic value
          },
        }),
      }
    );

    const data = await response.json();

    return res.json({
      success: true,
      providerResponse: data,
    });
  } catch (error) {
    console.error("WhatsApp OTP error:", error);
    return res.status(500).json({
      success: false,
      message: "WhatsApp OTP failed",
    });
  }
});



const jwt = require("jsonwebtoken");

app.post("/verify-otp", async (req, res) => {
  const { sessionId, otp } = req.body;

  try {
    const response = await axios.get(
      `https://2factor.in/API/V1/${process.env.TWO_FACTOR_API_KEY}/SMS/VERIFY/${sessionId}/${otp}`
    );

    if (response.data.Details === "OTP Matched") {
      // Create JWT
      const token = jwt.sign(
        { mobile: "verified-user" },
        process.env.JWT_SECRET,
        { expiresIn: "10m" }
      );

      return res.json({
        success: true,
        token,
      });
    } else {
      return res.status(400).json({ success: false });
    }
  } catch {
    res.status(500).json({ success: false });
  }
});


const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

