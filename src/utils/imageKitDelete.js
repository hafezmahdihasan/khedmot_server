import { imagekit } from "../config/imagekit.js";

const deleteFromImageKit = async (fileId) => {
  try {
    await imagekit.deleteFile(fileId);
    return true;
  } catch (error) {
    console.error("ImageKit delete error:", error.message);
    return false;
  }
};

export default deleteFromImageKit;
