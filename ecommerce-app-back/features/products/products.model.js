const mongoose = require("mongoose");
const slugify = require("slugify");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      unique: true,
      minLength: [3, "Product name must be at least 3 characters"],
      maxLength: [60, "Product name must be at most 60 characters"],
    },
    slug: { type: String, unique: true },
    description: {
      type: String,
      required: [true, "Product description is required"],
      trim: true,
      minLength: [10, "Description must be at least 10 characters"],
    },
    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [1, "Price must be a positive number"],
    },
    category: {
      type: String,
      required: [true, "Product category is required"],
      enum: {
        values: ["electronics", "clothes", "books", "sports", "home", "toys"],
        message: "Category is not supported",
      },
    },
    image: {
      url: { type: String, required: [true, "Product image is required"] },
      public_id: { type: String, required: true },
    },
    isDeleted: { type: Boolean, default: false, select: false },
  },
  { timestamps: true, versionKey: false }
);

// slug from the name
productSchema.pre("save", function () {
  if (this.name) this.slug = slugify(this.name, { lower: true });
});

// every find* only sees the products that are not soft deleted
productSchema.pre(/^find/, function () {
  if (this.getOptions().skipDeletedFilter) return;
  this.find({ isDeleted: { $ne: true } });
});

productSchema.pre("findOneAndUpdate", function () {
  const update = this.getUpdate() || {};
  const name = update.name || update.$set?.name;
  if (name) this.set({ slug: slugify(name, { lower: true }) });
});

const Product = mongoose.model("Product", productSchema);

module.exports = Product;
