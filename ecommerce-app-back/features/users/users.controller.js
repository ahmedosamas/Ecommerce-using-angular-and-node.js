const UsersService = require("./users.service");

exports.getAllUsers = async (req, res, next) => {
  const result = await UsersService.getAllUsers(req.query);
  res.status(200).json({ success: true, ...result });
};

exports.getDeletedUsers = async (req, res, next) => {
  const users = await UsersService.getDeletedUsers();
  res.status(200).json({ success: true, count: users.length, data: users });
};

exports.getUsersStatistics = async (req, res, next) => {
  const stats = await UsersService.getUsersStatistics();
  res.status(200).json({ success: true, data: stats });
};

exports.getOneUser = async (req, res, next) => {
  const user = await UsersService.getOneUser(req.params.id);
  res.status(200).json({ success: true, data: user });
};
