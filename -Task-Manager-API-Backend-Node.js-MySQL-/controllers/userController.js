const UserModel = require('../models/userModel');

const getUsers = async (req, res, next) => {
  try {
    const { limit = 20, offset = 0 } = req.query;
    const users = await UserModel.getAll({ limit, offset });
    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (err) {
    next(err);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { full_name, avatar_url } = req.body;
    const updated = await UserModel.updateProfile(req.user.id, { full_name, avatar_url });
    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: updated
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getUsers,
  updateProfile
};
