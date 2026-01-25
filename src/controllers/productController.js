const { Product } = require('../models');
const { asyncHandler } = require('../middleware/errorHandler');

// @desc    Get all products
// @route   GET /api/products
// @access  Private
exports.getProducts = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 20,
    isActive,
    search,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = req.query;

  // Build query
  const query = {};

  if (isActive !== undefined) query.isActive = isActive === 'true';

  if (search) {
    query.$or = [
      { productName: { $regex: search, $options: 'i' } },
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
    .sort({ productName: 1 })
    .select('productName price discountedPrice description remainingSlots totalSlots buttonText images status isActive tag');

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
    productName,
    sku,
    description,
    price,
    discountedPrice,
    images,
    remainingSlots,
    totalSlots,
    status,
    tag,
    buttonText,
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
    productName,
    sku,
    description,
    price,
    discountedPrice,
    images,
    remainingSlots,
    totalSlots,
    status,
    tag,
    buttonText,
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
    productName,
    sku,
    description,
    price,
    discountedPrice,
    images,
    isActive,
    remainingSlots,
    totalSlots,
    status,
    tag,
    buttonText,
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
  if (productName !== undefined) product.productName = productName;
  if (sku) product.sku = sku;
  if (description !== undefined) product.description = description;
  if (price !== undefined) product.price = price;
  if (discountedPrice !== undefined) product.discountedPrice = discountedPrice;
  if (images) product.images = images;
  if (isActive !== undefined) product.isActive = isActive;
  if (remainingSlots !== undefined) product.remainingSlots = remainingSlots;
  if (totalSlots !== undefined) product.totalSlots = totalSlots;
  if (status) product.status = status;
  if (tag !== undefined) product.tag = tag;
  if (buttonText !== undefined) product.buttonText = buttonText;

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

// @desc    Update slots
// @route   PATCH /api/products/:id/slots
// @access  Private
exports.updateSlots = asyncHandler(async (req, res) => {
  const { remainingSlots, totalSlots } = req.body;

  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy sản phẩm',
    });
  }

  if (remainingSlots !== undefined) {
    if (remainingSlots < 0) {
      return res.status(400).json({
        success: false,
        message: 'Số slots còn lại không thể âm',
      });
    }
    product.remainingSlots = remainingSlots;
  }

  if (totalSlots !== undefined) {
    if (totalSlots < 0) {
      return res.status(400).json({
        success: false,
        message: 'Tổng slots không thể âm',
      });
    }
    product.totalSlots = totalSlots;
  }

  await product.save();

  res.json({
    success: true,
    message: 'Cập nhật slots thành công',
    data: product,
  });
});
