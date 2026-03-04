const router = require('express').Router();
const { getAllInventory, getLowStockItems, addItem, updateItem, requestRestock, approveRestock, completeRestock, deleteItem } = require('../controllers/inventoryController');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', authenticate, getAllInventory);
router.get('/low-stock', authenticate, authorize('admin', 'labTechnician'), getLowStockItems);
router.post('/', authenticate, authorize('admin'), addItem);
router.put('/:id', authenticate, authorize('admin'), updateItem);
router.delete('/:id', authenticate, authorize('admin'), deleteItem);
router.post('/:id/request', authenticate, authorize('labTechnician'), requestRestock);
router.put('/:id/approve', authenticate, authorize('admin'), approveRestock);
router.put('/:id/complete', authenticate, authorize('admin'), completeRestock);

module.exports = router;
