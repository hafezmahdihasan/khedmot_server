import { v4 as uuidv4 } from "uuid";
import { imagekit } from "../config/imagekit.js";

const uploadToImageKit = async ({ buffer, fileName, folder }) => {
  const uniqueFileName = `${uuidv4()}-${fileName}`;
  const result = await imagekit.files.upload({
    file: buffer.toString("base64"),
    fileName: uniqueFileName,
    folder,
  });
  return { url: result.url, fileId: result.fileId };
};

export default uploadToImageKit;
