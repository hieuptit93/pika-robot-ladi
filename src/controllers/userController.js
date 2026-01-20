const { User } = require('../models');
const { asyncHandler } = require('../middleware/errorHandler');

// @desc    Get all users (paginated + filters)
// @route   GET /api/users
// @access  Private (admin only)
exports.getUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 50, role, isActive, search } = req.query;

  const query = {};

  if (role && role !== 'all') {
    query.role = role;
  }

  if (isActive !== undefined && isActive !== 'all') {
    query.isActive = isActive === 'true';
  }

  if (search) {
    const searchRegex = new RegExp(search, 'i');
    query.$or = [
      { email: searchRegex },
      { fullName: searchRegex },
      { phone: searchRegex },
    ];
  }

  const pageNum = parseInt(page, 10) || 1;
  const limitNum = parseInt(limit, 10) || 50;
  const skip = (pageNum - 1) * limitNum;

  const [users, total] = await Promise.all([
    User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    User.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: {
      items: users,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    },
  });
});

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private (admin only)
exports.getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy người dùng',
    });
  }

  res.json({
    success: true,
    data: user,
  });
});

// @desc    Create new user
// @route   POST /api/users
// @access  Private (admin only)
exports.createUser = asyncHandler(async (req, res) => {
  const { email, password, fullName, phone, role } = req.body;

  if (!email || !password || !fullName) {
    return res.status(400).json({
      success: false,
      message: 'Vui lòng nhập email, mật khẩu và họ tên',
    });
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return res.status(400).json({
      success: false,
      message: 'Email đã được sử dụng',
    });
  }

  const user = await User.create({
    email: email.toLowerCase(),
    password,
    fullName,
    phone,
    role: role || 'staff',
    isActive: true,
  });

  res.status(201).json({
    success: true,
    message: 'Tạo người dùng thành công',
    data: user,
  });
});

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private (admin only)
exports.updateUser = asyncHandler(async (req, res) => {
  const { fullName, phone, role, avatar, isActive } = req.body;

  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy người dùng',
    });
  }

  // prevent self role change
  if (req.params.id === req.user._id.toString() && role && role !== req.user.role) {
    return res.status(400).json({
      success: false,
      message: 'Không thể thay đổi vai trò của chính mình',
    });
  }

  if (fullName !== undefined) user.fullName = fullName;
  if (phone !== undefined) user.phone = phone;
  if (role !== undefined) user.role = role;
  if (avatar !== undefined) user.avatar = avatar;
  if (isActive !== undefined) user.isActive = isActive;

  await user.save();

  res.json({
    success: true,
    message: 'Cập nhật người dùng thành công',
    data: user,
  });
});

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private (admin only)
exports.deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy người dùng',
    });
  }

  if (req.params.id === req.user._id.toString()) {
    return res.status(400).json({
      success: false,
      message: 'Không thể xóa tài khoản của chính mình',
    });
  }

  await User.findByIdAndDelete(req.params.id);

  res.json({
    success: true,
    message: 'Xóa người dùng thành công',
  });
});

// @desc    Toggle user active status
// @route   PATCH /api/users/:id/toggle-active
// @access  Private (admin only)
exports.toggleActive = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy người dùng',
    });
  }

  if (req.params.id === req.user._id.toString()) {
    return res.status(400).json({
      success: false,
      message: 'Không thể vô hiệu hóa tài khoản của chính mình',
    });
  }

  user.isActive = !user.isActive;
  await user.save();

  res.json({
    success: true,
    message: user.isActive ? 'Kích hoạt người dùng thành công' : 'Vô hiệu hóa người dùng thành công',
    data: user,
  });
});

// @desc    Reset user password
// @route   PATCH /api/users/:id/reset-password
// @access  Private (admin only)
exports.resetPassword = asyncHandler(async (req, res) => {
  const { newPassword } = req.body;

  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Mật khẩu mới phải có ít nhất 6 ký tự',
    });
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy người dùng',
    });
  }

  user.password = newPassword;
  await user.save();

  res.json({
    success: true,
    message: 'Đặt lại mật khẩu thành công',
  });
});
