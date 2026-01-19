/**
 * @swagger
 * /api/orders:
 *   get:
 *     summary: Lấy danh sách đơn hàng
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Số trang
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Số đơn mỗi trang
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [open, confirmed, processing, shipped, delivered, cancelled, refunded]
 *         description: Lọc theo trạng thái đơn
 *       - in: query
 *         name: paymentStatus
 *         schema:
 *           type: string
 *           enum: [pending, success, failed, refunded]
 *         description: Lọc theo trạng thái thanh toán
 *       - in: query
 *         name: shippingStatus
 *         schema:
 *           type: string
 *           enum: [pending, ready_to_ship, shipping, delivered, returned, failed]
 *         description: Lọc theo trạng thái giao hàng
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Tìm theo mã đơn, tên, SĐT, email
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Từ ngày (YYYY-MM-DD)
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Đến ngày (YYYY-MM-DD)
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           default: createdAt
 *         description: Sắp xếp theo trường
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *     responses:
 *       200:
 *         description: Thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     orders:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Order'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *
 *   post:
 *     summary: Tạo đơn hàng mới (từ Landing Page)
 *     description: |
 *       API public để nhận đơn hàng từ landing page.
 *       Không cần xác thực, tự động tạo khách hàng mới nếu chưa tồn tại.
 *     tags: [Orders]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateOrderRequest'
 *           example:
 *             customerInfo:
 *               fullName: "Nguyễn Văn A"
 *               email: "customer@gmail.com"
 *               phone: "0901234567"
 *             items:
 *               - productName: "Robot Pika (Kèm thuê bao 6 tháng)"
 *                 quantity: 1
 *                 price: 2880000
 *             shippingAddress:
 *               fullName: "Nguyễn Văn A"
 *               phone: "0901234567"
 *               fullAddress: "123 Đường ABC, Quận 1, TP.HCM"
 *             paymentMethod: "BANK"
 *             utm:
 *               source: "facebook"
 *               medium: "cpc"
 *               campaign: "tet_2024"
 *     responses:
 *       201:
 *         description: Đặt hàng thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Đặt hàng thành công"
 *                 data:
 *                   type: object
 *                   properties:
 *                     orderCode:
 *                       type: string
 *                       example: "PK202601190001"
 *                     orderId:
 *                       type: string
 *                     totalAmount:
 *                       type: number
 *                     finalAmount:
 *                       type: number
 *       400:
 *         description: Dữ liệu không hợp lệ
 *
 * @swagger
 * /api/orders/stats:
 *   get:
 *     summary: Thống kê đơn hàng
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: Thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalOrders:
 *                       type: integer
 *                     statusStats:
 *                       type: object
 *                     paymentStats:
 *                       type: object
 *                     revenue:
 *                       type: object
 *                       properties:
 *                         totalRevenue:
 *                           type: number
 *                         avgOrderValue:
 *                           type: number
 *                         totalOrders:
 *                           type: integer
 *                     dailyStats:
 *                       type: array
 *
 * @swagger
 * /api/orders/{id}:
 *   get:
 *     summary: Lấy chi tiết đơn hàng
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Order ID
 *     responses:
 *       200:
 *         description: Thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Order'
 *       404:
 *         description: Không tìm thấy đơn hàng
 *
 *   put:
 *     summary: Cập nhật đơn hàng
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateOrderRequest'
 *     responses:
 *       200:
 *         description: Cập nhật thành công
 *       404:
 *         description: Không tìm thấy đơn hàng
 *
 *   delete:
 *     summary: Xóa đơn hàng (Admin only)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Đã xóa đơn hàng
 *       403:
 *         description: Không có quyền
 *       404:
 *         description: Không tìm thấy đơn hàng
 *
 * @swagger
 * /api/orders/code/{orderCode}:
 *   get:
 *     summary: Tìm đơn hàng theo mã
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderCode
 *         required: true
 *         schema:
 *           type: string
 *         example: PK202601190001
 *     responses:
 *       200:
 *         description: Thành công
 *       404:
 *         description: Không tìm thấy đơn hàng
 *
 * @swagger
 * /api/orders/{id}/status:
 *   patch:
 *     summary: Cập nhật trạng thái đơn hàng
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [open, confirmed, processing, shipped, delivered, cancelled, refunded]
 *               note:
 *                 type: string
 *                 description: Ghi chú nội bộ
 *     responses:
 *       200:
 *         description: Cập nhật thành công
 *
 * @swagger
 * /api/orders/{id}/confirm-payment:
 *   post:
 *     summary: Xác nhận thanh toán
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               paymentCode:
 *                 type: string
 *                 example: "FT25349306547083"
 *               paymentTime:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       200:
 *         description: Xác nhận thanh toán thành công
 *
 * @swagger
 * /api/orders/bulk:
 *   patch:
 *     summary: Cập nhật hàng loạt đơn hàng
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - orderIds
 *               - updates
 *             properties:
 *               orderIds:
 *                 type: array
 *                 items:
 *                   type: string
 *               updates:
 *                 type: object
 *                 properties:
 *                   status:
 *                     type: string
 *                   assignedTo:
 *                     type: string
 *     responses:
 *       200:
 *         description: Cập nhật thành công
 */
