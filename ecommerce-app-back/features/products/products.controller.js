const ProductsService = require("./products.service");

exports.getAllProducts = async (req, res, next) => {
  const result = await ProductsService.getAllProducts(req.query);
  res.status(200).json({ success: true, ...result });
};

exports.getDeletedProducts = async (req, res, next) => {
  const products = await ProductsService.getDeletedProducts();
  res.status(200).json({ success: true, count: products.length, data: products });
};

exports.getProductStates = async (req, res, next) => {
  const states = await ProductsService.getProductStates();
  res.status(200).json({ success: true, data: states });
};

exports.getOneProduct = async (req, res, next) => {
  const product = await ProductsService.getOneProduct(req.params.id);
  res.status(200).json({ success: true, data: product });
};

exports.getProductBySlug = async (req, res, next) => {
  const product = await ProductsService.getProductBySlug(req.params.slug);
  res.status(200).json({ success: true, data: product });
};

exports.createProduct = async (req, res, next) => {
  const product = await ProductsService.createProduct(req.body, req.file);
  res.status(201).json({ success: true, message: "Product is created", data: product });
};

exports.updateProduct = async (req, res, next) => {
  const product = await ProductsService.updateProduct(req.params.id, req.body, req.file);
  res.status(200).json({ success: true, message: "Product updated successfully", data: product });
};

exports.softDeleteProduct = async (req, res, next) => {
  const product = await ProductsService.softDeleteProduct(req.params.id);
  res.status(200).json({ success: true, message: "Product deleted successfully", data: product });
};
