const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  itemName: { type: String, required: true },
  category: { type: String, enum: ['reagent', 'kit', 'equipment', 'consumable'], required: true },
  stock: { type: Number, required: true, default: 0 },
  lowStockThreshold: { type: Number, default: 10 },
  unit: { type: String },
  lastRestocked: { type: Date },
  requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  requestedQuantity: { type: Number, default: 0 },
  restockNotes: { type: String },
  restockStatus: { type: String, enum: ['none', 'requested', 'approved', 'delivered'], default: 'none' }
}, { timestamps: true });

module.exports = mongoose.model('Inventory', inventorySchema);
