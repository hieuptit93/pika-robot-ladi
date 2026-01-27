const express = require('express');
const router = express.Router();
const sepayController = require('../controllers/sepayController');

/**
 * @swagger
 * tags:
 *   name: SePay
 *   description: SePay payment integration endpoints
 */

/**
 * @swagger
 * /api/sepay/payment-info/{orderCode}:
 *   get:
 *     summary: Get payment information for an order
 *     tags: [SePay]
 *     parameters:
 *       - in: path
 *         name: orderCode
 *         required: true
 *         schema:
 *           type: string
 *         description: Order code (e.g., PK202601270001)
 *     responses:
 *       200:
 *         description: Payment information retrieved successfully
 *       404:
 *         description: Order not found
 */
router.get('/payment-info/:orderCode', sepayController.getPaymentInfo);

/**
 * @swagger
 * /api/sepay/check-payment/{orderCode}:
 *   get:
 *     summary: Check payment status of an order
 *     tags: [SePay]
 *     parameters:
 *       - in: path
 *         name: orderCode
 *         required: true
 *         schema:
 *           type: string
 *         description: Order code (e.g., PK202601270001)
 *     responses:
 *       200:
 *         description: Payment status retrieved successfully
 *       404:
 *         description: Order not found
 */
router.get('/check-payment/:orderCode', sepayController.checkPaymentStatus);

/**
 * @swagger
 * /api/sepay/webhook:
 *   post:
 *     summary: SePay webhook endpoint for payment notifications
 *     tags: [SePay]
 *     description: This endpoint receives webhook callbacks from SePay when a bank transfer is detected
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               id:
 *                 type: number
 *               gateway:
 *                 type: string
 *               transactionDate:
 *                 type: string
 *               accountNumber:
 *                 type: string
 *               transferType:
 *                 type: string
 *               transferAmount:
 *                 type: number
 *               content:
 *                 type: string
 *               referenceCode:
 *                 type: string
 *     responses:
 *       200:
 *         description: Webhook processed successfully
 *       401:
 *         description: Unauthorized - Invalid API Key
 */
router.post('/webhook', sepayController.webhookHandler);

module.exports = router;
