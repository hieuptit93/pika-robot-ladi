const { Product } = require('../models');
const { asyncHandler } = require('../middleware/errorHandler');

// @desc    Get all products
// @route   GET /api/products
// @access  Private
exports.getProducts = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 20,
    category,
    isActive,
    search,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = req.query;

  // Build query
  const query = {};

  if (category) query.category = category;
  if (isActive !== undefined) query.isActive = isActive === 'true';

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { sku: { $regex: search, $options: 'i' } },
    ];
  }

  // Pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

  const [products, total] = await Promise.all([
    Product.find(query)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit)),
    Product.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: {
      products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    },
  });
});

// @desc    Get active products (for landing page)
// @route   GET /api/products/active
// @access  Public
exports.getActiveProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ isActive: true })
    .sort({ category: 1, name: 1 });

  res.json({
    success: true,
    data: products,
  });
});

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Private
exports.getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy sản phẩm',
    });
  }

  res.json({
    success: true,
    data: product,
  });
});

// @desc    Create product
// @route   POST /api/products
// @access  Private
exports.createProduct = asyncHandler(async (req, res) => {
  const {
    name,
    sku,
    description,
    category,
    price,
    discountedPrice,
    depositAmount,
    subscriptionMonths,
    images,
    stock,
    metadata,
  } = req.body;

  // Check if SKU already exists
  if (sku) {
    const existingProduct = await Product.findOne({ sku });
    if (existingProduct) {
      return res.status(400).json({
        success: false,
        message: 'SKU đã tồn tại',
      });
    }
  }

  const product = await Product.create({
    name,
    sku,
    description,
    category,
    price,
    discountedPrice,
    depositAmount,
    subscriptionMonths,
    images,
    stock,
    metadata,
  });

  res.status(201).json({
    success: true,
    message: 'Tạo sản phẩm thành công',
    data: product,
  });
});

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private
exports.updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy sản phẩm',
    });
  }

  const {
    name,
    sku,
    description,
    category,
    price,
    discountedPrice,
    depositAmount,
    subscriptionMonths,
    images,
    isActive,
    stock,
    metadata,
  } = req.body;

  // Check if new SKU conflicts
  if (sku && sku !== product.sku) {
    const existingProduct = await Product.findOne({ sku });
    if (existingProduct) {
      return res.status(400).json({
        success: false,
        message: 'SKU đã tồn tại',
      });
    }
  }

  // Update fields
  if (name) product.name = name;
  if (sku) product.sku = sku;
  if (description !== undefined) product.description = description;
  if (category) product.category = category;
  if (price !== undefined) product.price = price;
  if (discountedPrice !== undefined) product.discountedPrice = discountedPrice;
  if (depositAmount !== undefined) product.depositAmount = depositAmount;
  if (subscriptionMonths !== undefined) product.subscriptionMonths = subscriptionMonths;
  if (images) product.images = images;
  if (isActive !== undefined) product.isActive = isActive;
  if (stock !== undefined) product.stock = stock;
  if (metadata) product.metadata = { ...product.metadata, ...metadata };

  await product.save();

  res.json({
    success: true,
    message: 'Cập nhật sản phẩm thành công',
    data: product,
  });
});

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private (Admin only)
exports.deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy sản phẩm',
    });
  }

  await product.deleteOne();

  res.json({
    success: true,
    message: 'Đã xóa sản phẩm',
  });
});

// @desc    Toggle product active status
// @route   PATCH /api/products/:id/toggle
// @access  Private
exports.toggleProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy sản phẩm',
    });
  }

  product.isActive = !product.isActive;
  await product.save();

  res.json({
    success: true,
    message: product.isActive ? 'Đã kích hoạt sản phẩm' : 'Đã tắt sản phẩm',
    data: product,
  });
});

// @desc    Update stock
// @route   PATCH /api/products/:id/stock
// @access  Private
exports.updateStock = asyncHandler(async (req, res) => {
  const { quantity, operation } = req.body; // operation: 'add' or 'subtract'

  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy sản phẩm',
    });
  }

  if (operation === 'add') {
    product.stock += quantity;
  } else if (operation === 'subtract') {
    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: 'Số lượng tồn kho không đủ',
      });
    }
    product.stock -= quantity;
  } else {
    product.stock = quantity; // Set absolute value
  }

  await product.save();

  res.json({
    success: true,
    message: 'Cập nhật tồn kho thành công',
    data: product,
  });
});
