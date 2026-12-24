const router = require("express").Router();
const { getAllUsers, getDeletedUsers, getUsersStatistics, getOneUser } = require("./users.controller");
const auth = require("../../middlewares/authMiddleware");
const restrictTo = require("../../middlewares/restrictTo");
const User = require("./users.model");

router.route("/").get(auth, restrictTo("admin"), getAllUsers);
router.route("/deleted-users").get(auth, restrictTo("admin"), getDeletedUsers);
router.route("/statistics").get(auth, restrictTo("admin"), getUsersStatistics);
const MAIN_ADMIN_EMAIL = "aok812001@gmail.com";

router
  .route("/:id")
  .get(auth, restrictTo("admin"), getOneUser)
  .patch(auth, restrictTo("admin"), async (req, res, next) => {
    try {
      const target = await User.findById(req.params.id);
      if (!target) return res.status(404).json({ success: false, message: "User not found" });
      if (target.email === MAIN_ADMIN_EMAIL) {
        return res.status(403).json({ success: false, message: "Cannot modify the main admin" });
      }
      const updates = {};
      if (req.body.role) updates.role = req.body.role;
      if (typeof req.body.isConfirmed === "boolean") updates.isConfirmed = req.body.isConfirmed;
      const updateOp = req.body.role === "user" ? { $set: updates, $inc: { tokenVersion: 1 } } : updates;
      const user = await User.findByIdAndUpdate(req.params.id, updateOp, { new: true });
      res.status(200).json({ success: true, data: user });
    } catch (err) {
      next(err);
    }
  })
  .delete(auth, restrictTo("admin"), async (req, res, next) => {
    try {
      const target = await User.findById(req.params.id);
      if (!target) return res.status(404).json({ success: false, message: "User not found" });
      if (target.email === MAIN_ADMIN_EMAIL) {
        return res.status(403).json({ success: false, message: "Cannot delete the main admin" });
      }
      await User.findByIdAndDelete(req.params.id);
      res.status(200).json({ success: true, message: "User deleted" });
    } catch (err) {
      next(err);
    }
  });

module.exports = router;
