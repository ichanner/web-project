import {Router} from 'express'
import {randomUUID} from 'node:crypto'
import {ObjectId} from 'mongodb'
import {serviceRequests} from '../config/mongoCollections.js'
import {getTableById} from '../data/tables.js'
import {verifyTableToken} from '../utils/tableToken.js'
import {checkEnum, ForbiddenError} from '../utils/validation.js'

const router = Router()

router.post('/', async (req, res, next) => {
  try {
    const {token, type} = req.body ?? {}
    const identity = verifyTableToken(token)
    const requestType = checkEnum(type, ['help', 'bill'], 'type')
    const table = await getTableById(identity.tableId)

    if (table.restaurantId !== identity.restaurantId || table.token !== token.trim()) {
      throw new ForbiddenError('This table code is no longer valid')
    }

    const current = req.session.diner
    const sameTable = current?.tableId === identity.tableId &&
      current?.restaurantId === identity.restaurantId

    req.session.diner = {
      restaurantId: identity.restaurantId,
      tableId: identity.tableId,
      sessionId: sameTable && current.sessionId ? current.sessionId : randomUUID()
    }
    await new Promise((resolve, reject) => {
      req.session.save(error => error ? reject(error) : resolve())
    })

    const request = {
      _id: new ObjectId(),
      restaurantId: new ObjectId(identity.restaurantId),
      tableId: new ObjectId(identity.tableId),
      tableNumber: table.tableNumber,
      sessionId: req.session.diner.sessionId,
      type: requestType,
      status: 'pending',
      createdAt: new Date()
    }

    const collection = await serviceRequests()
    const result = await collection.insertOne(request)
    if (!result.acknowledged) throw new Error('Could not save service request')

    req.app.get('events').serviceRequest(identity.restaurantId, request.sessionId, request)
    res.status(201).json({serviceRequest: request})
  }
  catch (error) {
    next(error)
  }
})

export default router
