const Inventory = require('../models/Inventory');
const { sendNotification, broadcastToRole } = require('../utils/notificationHelper');

const getAllInventory = async (req, res) => {
  try {
    const { category, search } = req.query;
    const query = {};
    if (category) query.category = category;
    if (search) query.itemName = { $regex: search, $options: 'i' };

    const items = await Inventory.find(query).populate('requestedBy', 'name').sort({ itemName: 1 });
    res.json({ success: true, data: items });
  } catch (error) {
    console.error('Get inventory error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getLowStockItems = async (req, res) => {
  try {
    const items = await Inventory.find({ $expr: { $lt: ['$stock', '$lowStockThreshold'] } }).sort({ stock: 1 });
    res.json({ success: true, data: items });
  } catch (error) {
    console.error('Get low stock items error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const addItem = async (req, res) => {
  try {
    const item = await Inventory.create(req.body);
    res.status(201).json({ success: true, data: item });
  } catch (error) {
    console.error('Add inventory item error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const updateItem = async (req, res) => {
  try {
    const item = await Inventory.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    res.json({ success: true, data: item });
  } catch (error) {
    console.error('Update item error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const requestRestock = async (req, res) => {
  try {
    const { quantity, notes } = req.body;
    const item = await Inventory.findByIdAndUpdate(
      req.params.id,
      {
        restockStatus: 'requested',
        requestedBy: req.user._id,
        requestedQuantity: quantity || 0,
        restockNotes: notes || '',
      },
      { new: true }
    );
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });

    await broadcastToRole('admin', {
      sender: req.user._id, type: 'inventory',
      title: 'Restock Request',
      message: `Restock requested for ${item.itemName}${quantity ? ` (Qty: ${quantity})` : ''}`,
      data: { inventoryId: item._id }
    });

    res.json({ success: true, data: item });
  } catch (error) {
    console.error('Request restock error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const approveRestock = async (req, res) => {
  try {
    const item = await Inventory.findByIdAndUpdate(req.params.id, { restockStatus: 'approved' }, { new: true });
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    res.json({ success: true, data: item });
  } catch (error) {
    console.error('Approve restock error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const completeRestock = async (req, res) => {
  try {
    const { quantity } = req.body;
    const item = await Inventory.findByIdAndUpdate(
      req.params.id,
      {
        $inc: { stock: quantity || 0 },
        restockStatus: 'delivered',
        lastRestocked: new Date(),
        requestedQuantity: 0,
        restockNotes: '',
      },
      { new: true }
    );
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    res.json({ success: true, data: item });
  } catch (error) {
    console.error('Complete restock error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const deleteItem = async (req, res) => {
  try {
    const item = await Inventory.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    res.json({ success: true, message: 'Item deleted successfully' });
  } catch (error) {
    console.error('Delete inventory item error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getAllInventory, getLowStockItems, addItem, updateItem, requestRestock, approveRestock, completeRestock, deleteItem };
