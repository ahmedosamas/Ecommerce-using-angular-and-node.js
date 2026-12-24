const Product = require("./products.model");
const ApiFeatures = require("../../utils/ApiFeatures");
const AppError = require("../../utils/AppError");
const cleanupImage = require("../../utils/cleanupImage");

class ProductsService {
  static async getAllProducts(queryString) {
    const countQuery = new ApiFeatures(Product.find(), queryString).filter().search();
    const countFilter = { ...countQuery.query.getFilter(), isDeleted: { $ne: true } };
    const total = await Product.countDocuments(countFilter);

    const features = new ApiFeatures(Product.find(), queryString)
      .filter()
      .search()
      .sort()
      .fields()
      .pagination();

    const products = await features.query;

    return {
      total,
      page: features.page,
      limit: features.limit,
      count: products.length,
      data: ApiFeatures.filterFields(products),
    };
  }

  static async getDeletedProducts() {
    const products = await Product.find({ isDeleted: true }).select("+isDeleted").setOptions({ skipDeletedFilter: true });
    return ApiFeatures.filterFields(products);
  }

  static async getProductStates() {
    const states = await Product.aggregate([
      { $match: { isDeleted: { $ne: true } } },
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
          avgPrice: { $avg: "$price" },
          minPrice: { $min: "$price" },
          maxPrice: { $max: "$price" },
        },
      },
      { $sort: { count: -1 } },
    ]);
    return states;
  }

  static async getOneProduct(id) {
    const product = await Product.findById(id);
    if (!product) throw new AppError("Product not found", 404);
    return ApiFeatures.filterFields(product);
  }

  static async getProductBySlug(slug) {
    const product = await Product.findOne({ slug });
    if (!product) throw new AppError("Product not found", 404);
    return ApiFeatures.filterFields(product);
  }

  static async createProduct(body, file) {
    const image = file
      ? { url: file.path, public_id: file.filename }
      : { url: body.image, public_id: "external" };

    const product = await Product.create({ ...body, image });
    return ApiFeatures.filterFields(product);
  }

  static async updateProduct(id, body, file) {
    const product = await Product.findById(id);
    if (!product) throw new AppError("Product not found", 404);

    if (file) {
      await cleanupImage(product.image?.public_id);
      body.image = { url: file.path, public_id: file.filename };
    }

    const updated = await Product.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    });

    return ApiFeatures.filterFields(updated);
  }

  static async softDeleteProduct(id) {
    const product = await Product.findByIdAndUpdate(
      id,
      { isDeleted: true },
      { new: true }
    ).select("+isDeleted");
    if (!product) throw new AppError("Product not found", 404);
    return { _id: product._id };
  }
}

module.exports = ProductsService;
