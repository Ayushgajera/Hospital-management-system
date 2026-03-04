const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
  name: { type: String, required: true },
  genericName: { type: String },
  category: { type: String },
  manufacturer: { type: String },
  price: { type: Number, required: true },
  stock: { type: Number, required: true, default: 0 },
  lowStockThreshold: { type: Number, default: 20 },
  unit: { type: String, default: 'tablet' },
  requiresPrescription: { type: Boolean, default: true },
  description: { type: String }
}, { timestamps: true });

medicineSchema.virtual('isLowStock').get(function () {
  return this.stock < this.lowStockThreshold;
});

medicineSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Medicine', medicineSchema);
