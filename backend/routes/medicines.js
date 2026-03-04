const router = require('express').Router();
const { getAllMedicines, getMedicine, addMedicine, updateMedicine, deleteMedicine, getLowStockMedicines, restockMedicine, searchMedicines } = require('../controllers/medicineController');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', authenticate, getAllMedicines);
router.get('/search', authenticate, searchMedicines);
router.get('/low-stock', authenticate, authorize('admin'), getLowStockMedicines);
router.get('/:id', authenticate, getMedicine);
router.post('/', authenticate, authorize('admin'), addMedicine);
router.put('/:id', authenticate, authorize('admin'), updateMedicine);
router.delete('/:id', authenticate, authorize('admin'), deleteMedicine);
router.put('/:id/restock', authenticate, authorize('admin'), restockMedicine);

module.exports = router;
