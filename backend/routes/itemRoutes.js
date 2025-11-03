const express = require('express');
const router = express.Router();
const itemService = require('../services/itemService');
const logger = require('../utils/logger');

/**
 * @swagger
 * components:
 *   schemas:
 *     Item:
 *       type: object
 *       required:
 *         - name
 *       properties:
 *         id:
 *           type: string
 *           description: The auto-generated id of the item
 *         name:
 *           type: string
 *           description: The name of the item
 *         description:
 *           type: string
 *           description: The description of the item
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: The date the item was created
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: The date the item was updated
 */

/**
 * @swagger
 * /api/items:
 *   get:
 *     summary: Get all items
 *     tags: [Items]
 *     responses:
 *       200:
 *         description: List of all items
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Item'
 *                 message:
 *                   type: string
 *                   example: "Items retrieved successfully"
 */
router.get('/', async (req, res) => {
  logger.info('GET /api/items - Fetching all items', 'itemRoutes.js', 'GET /', 44);
  const items = await itemService.getAll();
  res.json({
    success: true,
    data: items,
    message: 'Items retrieved successfully'
  });
});

/**
 * @swagger
 * /api/items/{id}:
 *   get:
 *     summary: Get an item by ID
 *     tags: [Items]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The item id
 *         example: "507f1f77bcf86cd799439011"
 *     responses:
 *       200:
 *         description: Item found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Item'
 *                 message:
 *                   type: string
 *                   example: "Item retrieved successfully"
 */
router.get('/:id', async (req, res) => {
  logger.info(`GET /api/items/${req.params.id} - Fetching item by ID`, 'itemRoutes.js', 'GET /:id', 76);
  const item = await itemService.getById(req.params.id);
  res.json({
    success: true,
    data: item,
    message: item ? 'Item retrieved successfully' : 'Item not found'
  });
});

/**
 * @swagger
 * /api/items:
 *   post:
 *     summary: Create a new item
 *     tags: [Items]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 description: The name of the item
 *                 example: "Sample Item"
 *               description:
 *                 type: string
 *                 description: The description of the item
 *                 example: "This is a sample item description"
 *           examples:
 *             example1:
 *               value:
 *                 name: "My First Item"
 *                 description: "This is my first item"
 *     responses:
 *       200:
 *         description: Item created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Item'
 *                 message:
 *                   type: string
 *                   example: "Item created successfully"
 */
router.post('/', async (req, res) => {
  logger.info(`POST /api/items - Creating new item`, 'itemRoutes.js', 'POST /', 119);
  const item = await itemService.create(req.body);
  res.json({
    success: true,
    data: item,
    message: 'Item created successfully'
  });
});

/**
 * @swagger
 * /api/items/{id}:
 *   put:
 *     summary: Update an item by ID
 *     tags: [Items]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The item id
 *         example: "507f1f77bcf86cd799439011"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Updated Item Name"
 *               description:
 *                 type: string
 *                 example: "Updated description"
 *           examples:
 *             example1:
 *               value:
 *                 name: "Updated Item"
 *                 description: "This item has been updated"
 *     responses:
 *       200:
 *         description: Item updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Item'
 *                 message:
 *                   type: string
 *                   example: "Item updated successfully"
 */
router.put('/:id', async (req, res) => {
  logger.info(`PUT /api/items/${req.params.id} - Updating item`, 'itemRoutes.js', 'getAll', 166);
  const item = await itemService.update(req.params.id, req.body);
  res.json({
    success: true,
    data: item,
    message: item ? 'Item updated successfully' : 'Item not found'
  });
});

/**
 * @swagger
 * /api/items/{id}:
 *   delete:
 *     summary: Delete an item by ID
 *     tags: [Items]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The item id
 *         example: "507f1f77bcf86cd799439011"
 *     responses:
 *       200:
 *         description: Item deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: "507f1f77bcf86cd799439011"
 *                     deleted:
 *                       type: boolean
 *                       example: true
 *                 message:
 *                   type: string
 *                   example: "Item deleted successfully"
 */
router.delete('/:id', async (req, res) => {
  logger.info(`DELETE /api/items/${req.params.id} - Deleting item`, 'itemRoutes.js', 'DELETE /:id', 207);
  const item = await itemService.delete(req.params.id);
  res.json({
    success: true,
    data: item,
    message: item ? 'Item deleted successfully' : 'Item not found'
  });
});

module.exports = router;

