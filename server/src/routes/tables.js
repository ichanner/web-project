import {Router} from 'express';
import {closeTableOrders} from '../data/orders.js';
import {getTableById} from '../data/tables.js';
import {requireRole} from '../middleware/auth.js';
import {ForbiddenError} from '../utils/validation.js';

const router = Router();

router.patch('/:id/close', requireRole('server', 'manager'), async (req, res, next) => {
  try {
    const table = await getTableById(req.params.id);
    if (table.restaurantId !== req.session.user.restaurantId) {
      throw new ForbiddenError('Table belongs to another restaurant');
    }
    const {closedCount} = await closeTableOrders(req.params.id);
    res.json({
      tableId: table._id,
      status: 'available',
      closedCount
    });
  } catch (error) {
    next(error);
  }
});

export default router;
