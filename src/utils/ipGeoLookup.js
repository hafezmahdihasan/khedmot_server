// src/utils/ipGeoLookup.js
import axios from "axios";

const getGeoFromIp = async (ip) => {
  try {
    const response = await axios.get(`${process.env.IP_GEO_API}/${ip}`, {
      timeout: 3000,
    });
    return {
      country: response.data.country || "Unknown",
      city: response.data.city || "Unknown",
      region: response.data.region || "Unknown",
    };
  } catch (error) {
    console.error("IP Geo lookup error:", error.message);
    return { country: "BD", city: "Dhaka", region: "Dhaka" };
  }
};

export default getGeoFromIp;
