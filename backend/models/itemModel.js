const mongoose = require('mongoose');
const dbConfig = require('../config/database');

const itemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

const Item = mongoose.model('Item', itemSchema);

// Factory function to get appropriate model based on DB type
function getItemModel() {
  const dbType = dbConfig.getDbType();
  
  if (dbType === 'mongodb') {
    return Item;
  }
  
  // For SQL databases, return a model-like interface
  return {
    dbType,
    connection: dbConfig.getConnection()
  };
}

module.exports = getItemModel();

