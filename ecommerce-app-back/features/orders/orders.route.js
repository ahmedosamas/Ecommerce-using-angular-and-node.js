const router = require("express").Router();
const Order = require("./orders.model");
const auth = require("../../middlewares/authMiddleware");
const restrictTo = require("../../middlewares/restrictTo");

router.post("/", auth, async (req, res, next) => {
  try {
    const order = await Order.create({
      user: req.user._id,
      items: req.body.items,
      totalPrice: req.body.totalPrice,
      shippingAddress: req.body.shippingAddress,
      paymentMethod: req.body.paymentMethod || "cash",
      status: req.body.paymentMethod === "card" ? "paid" : "pending",
    });
    res.status(201).json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
});

router.get("/my-orders", auth, async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort("-createdAt");
    res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (err) {
    next(err);
  }
});

router.get("/", auth, restrictTo("admin"), async (req, res, next) => {
  try {
    const orders = await Order.find().populate("user", "name email").sort("-createdAt");
    res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (err) {
    next(err);
  }
});

router.patch("/:id", auth, restrictTo("admin"), async (req, res, next) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );
    res.status(200).json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
