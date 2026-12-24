const { cloudinary } = require("../config/cloudinary");

// Deletes an uploaded image from Cloudinary when the product is removed.
const cleanupImage = async (publicId) => {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.log(`Failed to delete image ${publicId}: ${error.message}`);
  }
};

module.exports = cleanupImage;
