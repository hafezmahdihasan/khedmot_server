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
      // v3 returns a score (0.0-1.0), v2 checkbox returns no score
      score: response.data.score ?? undefined,
    };
  } catch (error) {
    console.error("reCAPTCHA verification error:", error.message);
    return { success: false, score: 0 };
  }
};

export default verifyRecaptcha;
