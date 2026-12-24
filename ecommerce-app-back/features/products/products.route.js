const router = require("express").Router();
const {
  getAllProducts,
  getDeletedProducts,
  getProductStates,
  getOneProduct,
  getProductBySlug,
  createProduct,
  updateProduct,
  softDeleteProduct,
} = require("./products.controller");
const { createProductValidation, updateProductValidation } = require("../../validations/products.validations");
const validate = require("../../middlewares/validate");
const auth = require("../../middlewares/authMiddleware");
const restrictTo = require("../../middlewares/restrictTo");
const { upload } = require("../../config/cloudinary");

router
  .route("/")
  .get(getAllProducts)
  .post(auth, restrictTo("admin"), upload.single("image"), validate(createProductValidation), createProduct);

router.route("/deleted-products").get(auth, restrictTo("admin"), getDeletedProducts);
router.route("/get-states").get(getProductStates);
router.route("/slug/:slug").get(getProductBySlug);

router
  .route("/:id")
  .get(getOneProduct)
  .patch(auth, restrictTo("admin"), upload.single("image"), validate(updateProductValidation), updateProduct);

router.route("/:id/soft-delete").patch(auth, restrictTo("admin"), softDeleteProduct);

module.exports = router;
