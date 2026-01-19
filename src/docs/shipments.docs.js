/**
 * @swagger
 * /api/shipments:
 *   get:
 *     summary: Lấy danh sách vận đơn
 *     tags: [Shipments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [created, picked_up, in_transit, out_for_delivery, delivered, failed, returned]
 *       - in: query
 *         name: carrier
 *         schema:
 *           type: string
 *           enum: [GHTK, GHN, VNPOST, VIETTEL_POST, J&T, NINJAVAN, OTHER]
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Tìm theo mã vận đơn, mã đơn hàng, tên/SĐT người nhận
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
 *                     shipments:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Shipment'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *
 *   post:
 *     summary: Tạo vận đơn mới
 *     tags: [Shipments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateShipmentRequest'
 *     responses:
 *       201:
 *         description: Tạo vận đơn thành công
 *       400:
 *         description: Đơn hàng đã có vận đơn
 *       404:
 *         description: Không tìm thấy đơn hàng
 *
 * @swagger
 * /api/shipments/track/{trackingNumber}:
 *   get:
 *     summary: Tra cứu vận đơn (Public)
 *     description: API public để khách hàng tra cứu trạng thái vận đơn
 *     tags: [Shipments]
 *     parameters:
 *       - in: path
 *         name: trackingNumber
 *         required: true
 *         schema:
 *           type: string
 *         example: GHN123456789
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
 *                     trackingNumber:
 *                       type: string
 *                     carrier:
 *                       type: string
 *                     status:
 *                       type: string
 *                     timeline:
 *                       type: array
 *                     estimatedDeliveryDate:
 *                       type: string
 *       404:
 *         description: Không tìm thấy vận đơn
 *
 * @swagger
 * /api/shipments/stats:
 *   get:
 *     summary: Thống kê vận đơn
 *     tags: [Shipments]
 *     security:
 *       - bearerAuth: []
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
 *                     totalShipments:
 *                       type: integer
 *                     statusStats:
 *                       type: object
 *                     carrierStats:
 *                       type: object
 *                     deliveryStats:
 *                       type: object
 *
 * @swagger
 * /api/shipments/{id}:
 *   get:
 *     summary: Lấy chi tiết vận đơn
 *     tags: [Shipments]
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
 *         description: Thành công
 *       404:
 *         description: Không tìm thấy vận đơn
 *
 *   put:
 *     summary: Cập nhật vận đơn
 *     tags: [Shipments]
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
 *               carrier:
 *                 type: string
 *               trackingNumber:
 *                 type: string
 *               shippingFee:
 *                 type: number
 *               notes:
 *                 type: string
 *               estimatedDeliveryDate:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       200:
 *         description: Cập nhật thành công
 *
 *   delete:
 *     summary: Xóa vận đơn (Admin only)
 *     tags: [Shipments]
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
 *         description: Đã xóa vận đơn
 *
 * @swagger
 * /api/shipments/{id}/status:
 *   patch:
 *     summary: Cập nhật trạng thái vận đơn
 *     tags: [Shipments]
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
 *                 enum: [created, picked_up, in_transit, out_for_delivery, delivered, failed, returned]
 *               description:
 *                 type: string
 *                 example: "Đã giao hàng thành công"
 *               location:
 *                 type: string
 *                 example: "Quận 1, TP.HCM"
 *     responses:
 *       200:
 *         description: Cập nhật thành công
 */
