const mongoose = require("mongoose");

// LOCAL FIX (1 line, marked): sanitizeFilter makes Mongoose cast operator objects as plain
// values, so { isDeleted: { $ne: true } } throws "Cast to Boolean failed" and every GET /products
// returns 500 - it also breaks the course's price[gt]/price[lt] query features in ApiFeatures.
// mongoose.set("sanitizeFilter", true);

const connectDB = async () => {
  try {
    const con = await mongoose.connect(process.env.MONGO_URI);
    console.log(`Database connected: ${con.connection.host}/${con.connection.name}`);
    return con;
  } catch (error) {
    console.log(`Database connection error: ${error.message}`);
    throw error;
  }
};

module.exports = connectDB;
