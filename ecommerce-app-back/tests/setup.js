process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test_secret";
process.env.JWT_EXPIRES_IN = "1h";
process.env.EMAIL_TRANSPORT = "json";
process.env.RESET_PASSWORD_URL = "http://localhost:3000/auth/reset-password";

const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

let mongod;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create({ binary: { version: "7.0.14" } });
  await mongoose.connect(mongod.getUri("ecommerce_test"));
});

afterEach(async () => {
  const collections = await mongoose.connection.db.collections();
  for (const collection of collections) {
    await collection.deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});
