const Medicine = require('../models/Medicine');

const getAllMedicines = async (req, res) => {
  try {
    const { search, category, page = 1, limit = 20 } = req.query;
    const query = {};
    if (search) query.name = { $regex: search, $options: 'i' };
    if (category) query.category = category;

    const total = await Medicine.countDocuments(query);
    const medicines = await Medicine.find(query)
      .sort({ name: 1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({ success: true, data: { medicines, total, page: parseInt(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    console.error('Get medicines error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.findById(req.params.id);
    if (!medicine) return res.status(404).json({ success: false, message: 'Medicine not found' });
    res.json({ success: true, data: medicine });
  } catch (error) {
    console.error('Get medicine error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const addMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.create(req.body);
    res.status(201).json({ success: true, data: medicine });
  } catch (error) {
    console.error('Add medicine error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const updateMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!medicine) return res.status(404).json({ success: false, message: 'Medicine not found' });
    res.json({ success: true, data: medicine });
  } catch (error) {
    console.error('Update medicine error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const deleteMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.findByIdAndDelete(req.params.id);
    if (!medicine) return res.status(404).json({ success: false, message: 'Medicine not found' });
    res.json({ success: true, message: 'Medicine deleted' });
  } catch (error) {
    console.error('Delete medicine error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getLowStockMedicines = async (req, res) => {
  try {
    const medicines = await Medicine.find({ $expr: { $lt: ['$stock', '$lowStockThreshold'] } }).sort({ stock: 1 });
    res.json({ success: true, data: medicines });
  } catch (error) {
    console.error('Get low stock error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const restockMedicine = async (req, res) => {
  try {
    const { quantity } = req.body;
    if (!quantity || quantity <= 0) return res.status(400).json({ success: false, message: 'Valid quantity required' });

    const medicine = await Medicine.findByIdAndUpdate(
      req.params.id,
      { $inc: { stock: quantity } },
      { new: true }
    );
    if (!medicine) return res.status(404).json({ success: false, message: 'Medicine not found' });
    res.json({ success: true, data: medicine });
  } catch (error) {
    console.error('Restock medicine error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const searchMedicines = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.json({ success: true, data: [] });
    const medicines = await Medicine.find({ name: { $regex: q, $options: 'i' } }).limit(10).select('name genericName category stock price unit');
    res.json({ success: true, data: medicines });
  } catch (error) {
    console.error('Search medicines error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getAllMedicines, getMedicine, addMedicine, updateMedicine, deleteMedicine, getLowStockMedicines, restockMedicine, searchMedicines };
