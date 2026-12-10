import {Router} from 'express'
import {orders, serviceRequests} from '../config/mongoCollections.js'
import {getTablesByRestaurant} from '../data/tables.js'
import {requireRole} from '../middleware/auth.js'
import {checkId} from '../utils/validation.js'

const router = Router()

router.get('/', requireRole('manager', 'server'), async (req, res, next) => {
  try {
    const restaurantId = checkId(req.session.user.restaurantId, 'restaurantId')
    const orderCollection = await orders()
    const requestCollection = await serviceRequests()

    const [tables, openOrders, requests] = await Promise.all([
      getTablesByRestaurant(restaurantId.toString()),
      orderCollection.find({
        restaurantId,
        status: {$in: ['received', 'preparing', 'ready']}
      }).sort({createdAt: 1, _id: 1}).toArray(),
      requestCollection.find({restaurantId, status: 'pending'})
        .sort({createdAt: 1, _id: 1}).toArray()
    ])

    res.json({tables, orders: openOrders, serviceRequests: requests})
  }
  catch (error) {
    next(error)
  }
})

export default router
