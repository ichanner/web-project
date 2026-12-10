import {Router} from 'express'
import {orders} from '../config/mongoCollections.js'
import {requireRole} from '../middleware/auth.js'
import {checkId} from '../utils/validation.js'

const router = Router()

router.get('/orders', requireRole('manager', 'kitchen'), async (req, res, next) => {
  try {
    const restaurantId = checkId(req.session.user.restaurantId, 'restaurantId')
    const collection = await orders()
    const tickets = await collection.find({
      restaurantId,
      status: {$in: ['received', 'preparing', 'ready']}
    }).sort({createdAt: 1, _id: 1}).toArray()

    res.json({orders: tickets})
  }
  catch (error) {
    next(error)
  }
})

export default router
