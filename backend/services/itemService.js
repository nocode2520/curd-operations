const logger = require('../utils/logger');
const itemModel = require('../models/itemModel');
const dbConfig = require('../config/database');

class ItemService {
  async create(data) {
    logger.info(`Creating item: ${JSON.stringify(data)}`, 'itemService.js', 'create', 7);
    const dbType = dbConfig.getDbType();
    const connection = dbConfig.getConnection();
    
    if (dbType === 'mongodb') {
      const Item = itemModel;
      const item = new Item(data);
      await item.save();
      logger.info(`Item created successfully with ID: ${item._id}`, 'itemService.js', 'create', 14);
      return { id: item._id, ...item.toObject() };
    } else if (dbType === 'mysql') {
      const [result] = await connection.execute(
        'INSERT INTO items (name, description) VALUES (?, ?)',
        [data.name, data.description || null]
      );
      logger.info(`Item created successfully with ID: ${result.insertId}`, 'itemService.js', 'create', 20);
      return { id: result.insertId, name: data.name, description: data.description };
    } else if (dbType === 'postgres' || dbType === 'postgresql') {
      const result = await connection.query(
        'INSERT INTO items (name, description) VALUES ($1, $2) RETURNING *',
        [data.name, data.description || null]
      );
      logger.info(`Item created successfully with ID: ${result.rows[0].id}`, 'itemService.js', 'create', 27);
      return result.rows[0];
    }
  }

  async getAll() {
    logger.info('Fetching all items', 'itemService.js', 'getAll', 47);
    const dbType = dbConfig.getDbType();
    const connection = dbConfig.getConnection();
    
    if (dbType === 'mongodb') {
      const Item = itemModel;
      const items = await Item.find({});
      logger.info(`Retrieved ${items.length} items`, 'itemService.js', 'getAll', 53);
      return items.map(item => ({ id: item._id, ...item.toObject() }));
    } else if (dbType === 'mysql') {
      const [rows] = await connection.execute('SELECT * FROM items ORDER BY id DESC');
      logger.info(`Retrieved ${rows.length} items`, 'itemService.js', 'getAll', 57);
      return rows;
    } else if (dbType === 'postgres' || dbType === 'postgresql') {
      const result = await connection.query('SELECT * FROM items ORDER BY id DESC');
      logger.info(`Retrieved ${result.rows.length} items`, 'itemService.js', 'getAll', 61);
      return result.rows;
    }
  }

  async getById(id) {
    logger.info(`Fetching item with ID: ${id}`, 'itemService.js', 'getById', 77);
    const dbType = dbConfig.getDbType();
    const connection = dbConfig.getConnection();
    
    if (dbType === 'mongodb') {
      const Item = itemModel;
      const item = await Item.findById(id);
      if (!item) {
        logger.info(`Item not found with ID: ${id}`, 'itemService.js', 'getById', 84);
        return null;
      }
      logger.info(`Item retrieved successfully: ${id}`, 'itemService.js', 'getById', 87);
      return { id: item._id, ...item.toObject() };
    } else if (dbType === 'mysql') {
      const [rows] = await connection.execute('SELECT * FROM items WHERE id = ?', [id]);
      if (rows.length === 0) {
        logger.info(`Item not found with ID: ${id}`, 'itemService.js', 'getById', 92);
        return null;
      }
      logger.info(`Item retrieved successfully: ${id}`, 'itemService.js', 'getById', 95);
      return rows[0];
    } else if (dbType === 'postgres' || dbType === 'postgresql') {
      const result = await connection.query('SELECT * FROM items WHERE id = $1', [id]);
      if (result.rows.length === 0) {
        logger.info(`Item not found with ID: ${id}`, 'itemService.js', 'getById', 100);
        return null;
      }
      logger.info(`Item retrieved successfully: ${id}`, 'itemService.js', 'getById', 103);
      return result.rows[0];
    }
  }

  async update(id, data) {
    logger.info(`Updating item ${id} with data: ${JSON.stringify(data)}`, 'itemService.js', 'update', 125);
    const dbType = dbConfig.getDbType();
    const connection = dbConfig.getConnection();
    
    if (dbType === 'mongodb') {
      const Item = itemModel;
      const item = await Item.findByIdAndUpdate(id, data, { new: true, runValidators: true });
      if (!item) {
        logger.info(`Item not found with ID: ${id}`, 'itemService.js', 'update', 132);
        return null;
      }
      logger.info(`Item updated successfully: ${id}`, 'itemService.js', 'update', 135);
      return { id: item._id, ...item.toObject() };
    } else if (dbType === 'mysql') {
      const [result] = await connection.execute(
        'UPDATE items SET name = ?, description = ? WHERE id = ?',
        [data.name, data.description || null, id]
      );
      if (result.affectedRows === 0) {
        logger.info(`Item not found with ID: ${id}`, 'itemService.js', 'update', 142);
        return null;
      }
      logger.info(`Item updated successfully: ${id}`, 'itemService.js', 'update', 145);
      return await this.getById(id);
    } else if (dbType === 'postgres' || dbType === 'postgresql') {
      const result = await connection.query(
        'UPDATE items SET name = $1, description = $2, updatedAt = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *',
        [data.name, data.description || null, id]
      );
      if (result.rows.length === 0) {
        logger.info(`Item not found with ID: ${id}`, 'itemService.js', 'update', 152);
        return null;
      }
      logger.info(`Item updated successfully: ${id}`, 'itemService.js', 'update', 155);
      return result.rows[0];
    }
  }

  async delete(id) {
    logger.info(`Deleting item with ID: ${id}`, 'itemService.js', 'delete', 181);
    const dbType = dbConfig.getDbType();
    const connection = dbConfig.getConnection();
    
    if (dbType === 'mongodb') {
      const Item = itemModel;
      const item = await Item.findByIdAndDelete(id);
      if (!item) {
        logger.info(`Item not found with ID: ${id}`, 'itemService.js', 'delete', 188);
        return null;
      }
      logger.info(`Item deleted successfully: ${id}`, 'itemService.js', 'delete', 191);
      return { id: item._id, ...item.toObject() };
    } else if (dbType === 'mysql') {
      const [result] = await connection.execute('DELETE FROM items WHERE id = ?', [id]);
      if (result.affectedRows === 0) {
        logger.info(`Item not found with ID: ${id}`, 'itemService.js', 'delete', 196);
        return null;
      }
      logger.info(`Item deleted successfully: ${id}`, 'itemService.js', 'delete', 199);
      return { id, deleted: true };
    } else if (dbType === 'postgres' || dbType === 'postgresql') {
      const result = await connection.query('DELETE FROM items WHERE id = $1 RETURNING *', [id]);
      if (result.rows.length === 0) {
        logger.info(`Item not found with ID: ${id}`, 'itemService.js', 'delete', 204);
        return null;
      }
      logger.info(`Item deleted successfully: ${id}`, 'itemService.js', 'delete', 207);
      return result.rows[0];
    }
  }
}

module.exports = new ItemService();

