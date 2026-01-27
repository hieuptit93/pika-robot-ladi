/**
 * @swagger
 * tags:
 *   name: Vouchers
 *   description: Voucher management
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Voucher:
 *       type: object
 *       properties:
 *         code:
 *           type: string
 *           description: Unique voucher code (uppercase)
 *           example: PIKASALE50
 *         description:
 *           type: string
 *           example: Giảm 50% cho đơn hàng đầu tiên
 *         discountType:
 *           type: string
 *           enum: [percentage, fixed]
 *           default: fixed
 *         discountValue:
 *           type: number
 *           example: 50000
 *         maxDiscountAmount:
 *           type: number
 *           description: Max discount amount for percentage type
 *         minOrderValue:
 *           type: number
 *           default: 0
 *         startDate:
 *           type: string
 *           format: date-time
 *         endDate:
 *           type: string
 *           format: date-time
 *         usageLimit:
 *           type: number
 *           description: Total usage limit
 *         usedCount:
 *           type: number
 *           default: 0
 *         isActive:
 *           type: boolean
 *           default: true
 *
 *     VoucherCheckPayload:
 *       type: object
 *       required:
 *         - code
 *         - orderValue
 *       properties:
 *         code:
 *           type: string
 *           example: PIKASALE50
 *         orderValue:
 *           type: number
 *           example: 3420000
 *
 *     VoucherCheckResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         data:
 *           type: object
 *           properties:
 *             code:
 *               type: string
 *             discountType:
 *               type: string
 *             discountValue:
 *               type: number
 *             discountAmount:
 *               type: number
 *               description: Calculated discount amount
 *             description:
 *               type: string
 */

/**
 * @swagger
 * /api/vouchers/check:
 *   post:
 *     summary: Check if a voucher is valid
 *     tags: [Vouchers]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/VoucherCheckPayload'
 *     responses:
 *       200:
 *         description: Voucher is valid
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/VoucherCheckResponse'
 *       400:
 *         description: Invalid voucher (expired, not found, or conditions not met)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: Mã giảm giá không tồn tại
 *       404:
 *         description: Voucher not found
 */

/**
 * @swagger
 * /api/vouchers:
 *   post:
 *     summary: Create a new voucher
 *     tags: [Vouchers]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Voucher'
 *     responses:
 *       201:
 *         description: Voucher created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Voucher'
 */
