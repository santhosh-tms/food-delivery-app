const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  updateUserRole,
  deleteUser,
  getStats
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// All routes protected and admin-only
router.use(protect, authorize('admin'));

router.get('/users', getAllUsers);
router.get('/stats', getStats);
router.put('/users/:id/role', updateUserRole);
router.delete('/users/:id', deleteUser);

module.exports = router;