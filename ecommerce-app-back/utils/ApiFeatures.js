class ApiFeatures {
  constructor(query, queryString) {
    this.query = query;
    this.queryString = queryString;
  }

  filter() {
    const excludedFields = ["sort", "search", "fields", "page", "limit"];
    const queryObj = { ...this.queryString };
    excludedFields.forEach((field) => delete queryObj[field]);

    const queryStr = JSON.stringify(queryObj).replace(
      /\b(gt|gte|lt|lte)\b/g,
      (match) => `$${match}`
    );

    this.query = this.query.find(JSON.parse(queryStr));
    return this;
  }

  search() {
    if (this.queryString.search) {
      this.query = this.query.find({
        name: { $regex: this.queryString.search, $options: "i" },
      });
    }
    return this;
  }

  sort() {
    if (this.queryString.sort) {
      this.query = this.query.sort(this.queryString.sort.split(",").join(" "));
    } else {
      this.query = this.query.sort("-createdAt");
    }
    return this;
  }

  fields() {
    if (this.queryString.fields) {
      this.query = this.query.select(this.queryString.fields.split(",").join(" "));
    } else {
      this.query = this.query.select("-__v");
    }
    return this;
  }

  pagination() {
    const page = Math.max(1, Number(this.queryString.page) || 1);
    const limit = Math.max(1, Number(this.queryString.limit) || 10);
    this.query = this.query.skip((page - 1) * limit).limit(limit);
    this.page = page;
    this.limit = limit;
    return this;
  }

  // Hide fields that must never reach the client (isDeleted, password, reset codes...)
  static filterFields(data, hidden = ["isDeleted", "__v"]) {
    const plain = Array.isArray(data) ? data : [data];
    const cleaned = plain.map((item) => {
      const obj = typeof item.toObject === "function" ? item.toObject() : { ...item };
      hidden.forEach((field) => delete obj[field]);
      return obj;
    });
    return Array.isArray(data) ? cleaned : cleaned[0];
  }
}

module.exports = ApiFeatures;
