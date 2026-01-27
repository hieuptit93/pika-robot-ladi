/**
 * @swagger
 * tags:
 *   name: SePay
 *   description: SePay payment gateway integration
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     PaymentInfo:
 *       type: object
 *       properties:
 *         orderCode:
 *           type: string
 *           description: Order code (e.g., PK202601270001)
 *           example: PK202601270001
 *         amount:
 *           type: number
 *           description: Payment amount in VND
 *           example: 2880000
 *         bankInfo:
 *           type: object
 *           properties:
 *             bankCode:
 *               type: string
 *               example: MBBank
 *             bankAccount:
 *               type: string
 *               example: "678699776"
 *             beneficiary:
 *               type: string
 *               example: STEP UP EDUCATION JSC
 *         qrUrl:
 *           type: string
 *           description: URL to QR code image for payment
 *           example: https://qr.sepay.vn/img?bank=MBBank&acc=678699776&amount=2880000&des=PK202601270001
 *         transferContent:
 *           type: string
 *           description: Transfer content (order code)
 *           example: PK202601270001
 *         paymentStatus:
 *           type: string
 *           enum: [pending, success, failed, refunded]
 *           example: pending
 *     
 *     PaymentStatus:
 *       type: object
 *       properties:
 *         orderCode:
 *           type: string
 *           example: PK202601270001
 *         paymentStatus:
 *           type: string
 *           enum: [pending, success, failed, refunded]
 *           example: success
 *         paymentTime:
 *           type: string
 *           format: date-time
 *           example: "2026-01-27T10:30:00.000Z"
 *         paymentCode:
 *           type: string
 *           description: Bank reference code
 *           example: MBVCB.3278907687
 *
 *     WebhookPayload:
 *       type: object
 *       properties:
 *         id:
 *           type: number
 *           description: Transaction ID from SePay
 *           example: 92704
 *         gateway:
 *           type: string
 *           description: Bank name
 *           example: MBBank
 *         transactionDate:
 *           type: string
 *           description: Transaction date time
 *           example: "2026-01-27 14:02:37"
 *         accountNumber:
 *           type: string
 *           description: Bank account number
 *           example: "678699776"
 *         subAccount:
 *           type: string
 *           nullable: true
 *           description: Sub account (for virtual accounts)
 *         transferType:
 *           type: string
 *           enum: [in, out]
 *           description: Transfer type - in for incoming, out for outgoing
 *           example: in
 *         transferAmount:
 *           type: number
 *           description: Transfer amount in VND
 *           example: 2880000
 *         accumulated:
 *           type: number
 *           description: Account balance after transaction
 *           example: 19077000
 *         code:
 *           type: string
 *           nullable: true
 *           description: Payment code (if configured)
 *         content:
 *           type: string
 *           description: Transfer content/note
 *           example: "Thanh toan don hang PK202601270001"
 *         referenceCode:
 *           type: string
 *           description: Bank reference code
 *           example: MBVCB.3278907687
 *         description:
 *           type: string
 *           description: Full SMS content from bank
 */

/**
 * @swagger
 * /api/sepay/payment-info/{orderCode}:
 *   get:
 *     summary: Get payment information for an order
 *     description: Retrieve QR code and bank details for payment. Use this after order creation to display payment instructions.
 *     tags: [SePay]
 *     parameters:
 *       - in: path
 *         name: orderCode
 *         required: true
 *         schema:
 *           type: string
 *         description: Order code (e.g., PK202601270001)
 *         example: PK202601270001
 *     responses:
 *       200:
 *         description: Payment information retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/PaymentInfo'
 *       404:
 *         description: Order not found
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
 *                   example: Không tìm thấy đơn hàng
 */

/**
 * @swagger
 * /api/sepay/check-payment/{orderCode}:
 *   get:
 *     summary: Check payment status of an order
 *     description: Poll this endpoint to check if payment has been received. Recommended polling interval is 2-5 seconds.
 *     tags: [SePay]
 *     parameters:
 *       - in: path
 *         name: orderCode
 *         required: true
 *         schema:
 *           type: string
 *         description: Order code (e.g., PK202601270001)
 *         example: PK202601270001
 *     responses:
 *       200:
 *         description: Payment status retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/PaymentStatus'
 *       404:
 *         description: Order not found
 */

/**
 * @swagger
 * /api/sepay/webhook:
 *   post:
 *     summary: SePay webhook endpoint
 *     description: |
 *       Receives payment notifications from SePay when a bank transfer is detected.
 *       This endpoint should be configured in your SePay dashboard.
 *       
 *       **Security:** Use API Key authentication in SePay dashboard. SePay will send:
 *       `Authorization: Apikey YOUR_API_KEY`
 *       
 *       **Important:** Always return HTTP 200 to acknowledge receipt. SePay will retry if non-2xx received.
 *     tags: [SePay]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/WebhookPayload'
 *     responses:
 *       200:
 *         description: Webhook processed successfully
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
 *                   example: Webhook processed successfully
 *       401:
 *         description: Unauthorized - Invalid API Key
 */
