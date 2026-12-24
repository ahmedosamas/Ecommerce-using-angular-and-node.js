const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const multer = require("multer");
const fs = require("fs");
const path = require("path");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "ecommerce/products",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    public_id: (req, file) => `${Date.now()}-${file.originalname.split(".")[0]}`,
    transformation: [{ width: 800, height: 800, crop: "limit" }],
  },
});

// ---------------------------------------------------------------------------------------------
// LOCAL FALLBACK (added, clearly marked - the only addition in the backend):
// when CLOUDINARY_CLOUD_NAME is empty, uploads go to ./public/uploads and file.path is an
// absolute URL (http://localhost:3000/uploads/<file>), so add/edit product works without a
// Cloudinary account. Set the three CLOUDINARY_* keys and this block is never used.
// ---------------------------------------------------------------------------------------------
const localDir = path.join(__dirname, "..", "public", "uploads");

const localStorage = {
  _handleFile(req, file, cb) {
    fs.mkdirSync(localDir, { recursive: true });
    const ext = file.originalname.split(".")[1] || "png";
    const name = `${Date.now()}-${file.originalname.split(".")[0]}.${ext}`;
    const out = fs.createWriteStream(path.join(localDir, name));
    file.stream.pipe(out);
    out.on("finish", () =>
      cb(null, { path: `${req.protocol}://${req.get("host")}/uploads/${name}`, filename: name })
    );
    out.on("error", cb);
  },
  _removeFile(req, file, cb) {
    fs.unlink(path.join(localDir, file.filename), () => cb(null));
  },
};

const upload = multer({
  storage: process.env.CLOUDINARY_CLOUD_NAME ? storage : localStorage,
});

module.exports = { cloudinary, upload };
