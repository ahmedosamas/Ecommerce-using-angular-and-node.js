const User = require("./users.model");
const ApiFeatures = require("../../utils/ApiFeatures");
const AppError = require("../../utils/AppError");

class UsersService {
  static async getAllUsers(queryString) {
    const features = new ApiFeatures(User.find(), queryString).sort().fields().pagination();
    const users = await features.query;
    return { page: features.page, limit: features.limit, count: users.length, data: users };
  }

  static async getDeletedUsers() {
    // there is no soft delete on users in the course, so this returns the empty set
    // until a deletedAt/isDeleted field is added to the schema.
    return [];
  }

  static async getUsersStatistics() {
    const stats = await User.aggregate([
      {
        $group: {
          _id: "$role",
          count: { $sum: 1 },
          confirmed: { $sum: { $cond: ["$isConfirmed", 1, 0] } },
        },
      },
      { $sort: { count: -1 } },
    ]);
    return stats;
  }

  static async getOneUser(id) {
    const user = await User.findById(id);
    if (!user) throw new AppError("User not found", 404);
    return user;
  }
}

module.exports = UsersService;
