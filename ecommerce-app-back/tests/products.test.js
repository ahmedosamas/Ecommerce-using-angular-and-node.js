require("./setup");

const request = require("supertest");
const bcrypt = require("bcrypt");
const app = require("../app");
const Product = require("../features/products/products.model");
const User = require("../features/users/users.model");

let adminToken;

const createAdmin = async () => {
  const admin = await User.create({
    name: "Admin User",
    email: "admin@test.com",
    password: await bcrypt.hash("admin123", 10),
    isConfirmed: true,
    role: "admin",
  });
  adminToken = admin.generateToken();
  return admin;
};

const product = {
  name: "Gaming Laptop",
  description: "A fast gaming laptop with 16GB of RAM.",
  price: 1500,
  category: "electronics",
  image: "https://example.com/laptop.png",
};

describe("Products API", () => {
  beforeEach(createAdmin);

  it("creates a product with a slug", async () => {
    const res = await request(app)
      .post("/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(product);

    expect(res.status).toBe(201);
    expect(res.body.data.name).toBe(product.name);
    expect(res.body.data.slug).toBe("gaming-laptop");
    expect(res.body.data.image).toEqual({ url: product.image, public_id: "external" });
    expect(res.body.data.isDeleted).toBeUndefined();
  });

  it("rejects a product without name, with a negative price", async () => {
    const res = await request(app)
      .post("/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ description: "short", price: -5, category: "food" });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain("Name");
    expect(res.body.message).toContain("Price");
    expect(res.body.message).toContain("Category");
  });

  it("requires an admin token to create", async () => {
    const anonymous = await request(app).post("/products").send(product);
    expect(anonymous.status).toBe(401);

    const user = await User.create({
      name: "Normal User",
      email: "user@test.com",
      password: await bcrypt.hash("user123", 10),
      isConfirmed: true,
    });

    const asUser = await request(app)
      .post("/products")
      .set("Authorization", `Bearer ${user.generateToken()}`)
      .send(product);
    expect(asUser.status).toBe(403);
  });

  it("filters, searches, sorts, selects fields and paginates", async () => {
    await Product.create([
      { name: "Cheap Ball", description: "A cheap ball for training.", price: 100, category: "sports", image: { url: "a.png", public_id: "a" } },
      { name: "Mid Racket", description: "A racket for club players.", price: 800, category: "sports", image: { url: "b.png", public_id: "b" } },
      { name: "Pro Watch", description: "A watch with smart features.", price: 4000, category: "electronics", image: { url: "c.png", public_id: "c" } },
    ]);

    const filtered = await request(app).get("/products?category=sports&price[gt]=200");
    expect(filtered.status).toBe(200);
    expect(filtered.body.total).toBe(1);
    expect(filtered.body.data[0].name).toBe("Mid Racket");

    const searched = await request(app).get("/products?search=watch");
    expect(searched.body.total).toBe(1);

    const sorted = await request(app).get("/products?sort=-price&limit=1");
    expect(sorted.body.data[0].name).toBe("Pro Watch");
    expect(sorted.body.count).toBe(1);

    const fields = await request(app).get("/products?fields=name,price");
    expect(fields.body.data[0].category).toBeUndefined();
    expect(fields.body.data[0].name).toBeDefined();

    const page2 = await request(app).get("/products?page=2&limit=2&sort=price");
    expect(page2.body.data).toHaveLength(1);
  });

  it("gets one product by id and by slug", async () => {
    const created = await Product.create({
      name: "Desk Lamp",
      description: "A warm desk lamp for late nights.",
      price: 60,
      category: "home",
      image: { url: "l.png", public_id: "l" },
    });

    const byId = await request(app).get(`/products/${created._id}`);
    expect(byId.status).toBe(200);

    const bySlug = await request(app).get("/products/slug/desk-lamp");
    expect(bySlug.status).toBe(200);
    expect(bySlug.body.data.name).toBe("Desk Lamp");

    const missing = await request(app).get("/products/64b7f9a1f1f1f1f1f1f1f1f1");
    expect(missing.status).toBe(404);
  });

  it("returns product states grouped by category", async () => {
    await Product.create([
      { name: "Ball One", description: "A ball for training sessions.", price: 100, category: "sports", image: { url: "a.png", public_id: "a" } },
      { name: "Ball Two", description: "Another ball for training.", price: 300, category: "sports", image: { url: "b.png", public_id: "b" } },
    ]);

    const res = await request(app).get("/products/get-states");
    expect(res.status).toBe(200);
    expect(res.body.data[0]._id).toBe("sports");
    expect(res.body.data[0].count).toBe(2);
    expect(res.body.data[0].avgPrice).toBe(200);
  });

  it("updates a product and keeps the slug in sync", async () => {
    const created = await Product.create({
      name: "Old Name",
      description: "A product with an old name.",
      price: 100,
      category: "home",
      image: { url: "x.png", public_id: "x" },
    });

    const res = await request(app)
      .patch(`/products/${created._id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "New Name", price: 250 });

    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe("New Name");
    expect(res.body.data.slug).toBe("new-name");
    expect(res.body.data.price).toBe(250);
  });

  it("soft deletes a product: hidden from reads, visible in deleted-products", async () => {
    const created = await Product.create({
      name: "Throw Away",
      description: "A product that will be soft deleted.",
      price: 10,
      category: "toys",
      image: { url: "d.png", public_id: "d" },
    });

    const deleted = await request(app)
      .patch(`/products/${created._id}/soft-delete`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(deleted.status).toBe(200);

    const afterDelete = await request(app).get(`/products/${created._id}`);
    expect(afterDelete.status).toBe(404);

    const list = await request(app).get("/products");
    expect(list.body.total).toBe(0);

    const deletedList = await request(app)
      .get("/products/deleted-products")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(deletedList.body.count).toBe(1);
    expect(deletedList.body.data[0].name).toBe("Throw Away");
    // isDeleted is hidden from every response by ApiFeatures.filterFields
    expect(deletedList.body.data[0].isDeleted).toBeUndefined();
  });
});
