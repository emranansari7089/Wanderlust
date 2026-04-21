const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_API_KEY,
  api_secret: process.env.CLOUD_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "wanderlust_DEV",
    allowedFormats: ["png", "jpg", "jpeg"],
    public_id: (req, file) =>
      `${Date.now()}-${Math.random().toString(36).substring(2)}-${
        file.originalname.split(".")[0]
      }`,
    transformation: [{ width: 800, height: 600, quality: 85, crop: "fill" }],
  },
});

module.exports = {
  cloudinary,
  storage,
};
