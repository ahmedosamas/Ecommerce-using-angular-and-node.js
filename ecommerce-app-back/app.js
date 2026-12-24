require("dotenv").config();

const express = require("express");
const path = require("path");
const morgan = require("morgan");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const authRouter = require("./features/auth/auth.route");
const productsRouter = require("./features/products/products.route");
const usersRouter = require("./features/users/users.route");
const ordersRouter = require("./features/orders/orders.route");
const globalError = require("./middlewares/globalError");

const app = express();

app.set("query parser", "extended");
app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());
app.use(morgan("dev"));

// security
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors());
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: process.env.NODE_ENV === "test" ? 100000 : 100,
    message: { success: false, message: "Too many requests, please try again later" },
  })
);

app.get("/", (req, res) => {
  res.status(200).send("E-commerce API is running");
});

app.use("/auth", authRouter);
app.use("/products", productsRouter);
app.use("/users", usersRouter);
app.use("/orders", ordersRouter);

app.use((req, res) => {
  res.status(404).json({ success: false, message: `Can't find ${req.originalUrl} on this server` });
});

app.use(globalError);

module.exports = app;
