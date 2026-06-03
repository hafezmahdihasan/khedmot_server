// src/utils/verifyRecaptcha.js
import axios from "axios";

const verifyRecaptcha = async (token) => {
  try {
    const response = await axios.post(
      "https://www.google.com/recaptcha/api/siteverify",
      null,
      {
        params: {
          secret: process.env.RECAPTCHA_SECRET_KEY,
          response: token,
        },
      },
    );
    return {
      success: response.data.success,
      score: response.data.score || 0,
    };
  } catch (error) {
    console.error("reCAPTCHA verification error:", error.message);
    return { success: false, score: 0 };
  }
};

export default verifyRecaptcha;
