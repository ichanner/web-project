import http from 'http'
import express from 'express'
import cors from 'cors'
import {config} from './config/settings.js'
import {dbConnection} from './config/mongoConnection.js'
import {connectRedis} from './config/redisConnection.js'
import {sessionMiddleware} from './config/session.js'
import authRoutes from './routes/auth.js'
import kitchenRoutes from './routes/kitchen.js'
import floorRoutes from './routes/floor.js'
import serviceRoutes from './routes/serviceRequests.js'
import setupSockets from './realtime/index.js'
import createEvents from './realtime/events.js'

const app = express()

app.set('trust proxy', 1)
app.use(cors({origin: config.webOrigin, credentials: true}))
app.use(express.json({limit: '1mb'}))
app.use(sessionMiddleware)

app.get('/api/health', (req, res) => {
  res.json({status: 'ok'})
})

app.use('/api/auth', authRoutes)
app.use('/api/kitchen', kitchenRoutes)
app.use('/api/floor', floorRoutes)
app.use('/api/diner/service-requests', serviceRoutes)

app.use((req, res) => {
  res.status(404).json({error: 'Route not found'})
})

app.use((error, req, res, next) => {
  const status = error.status || 500
  if (status >= 500) {
    console.log(`Request failed: ${error.message}`)
  }
  res.status(status).json({
    error: status >= 500 ? 'Something went wrong on the server' : error.message
  })
})

const start = async () => {
  await dbConnection()
  console.log(`Connected to MongoDB database "${config.databaseName}"`)
  await connectRedis()

  const server = http.createServer(app)
  const io = setupSockets(server)
  app.set('io', io)
  app.set('events', createEvents(io))

  server.listen(config.port, () => {
    console.log(`TableTap API listening on port ${config.port}`)
  })
}

start().catch((error) => {
  console.error(`Startup error: ${error.message}`)
  process.exit(1)
})

export default app
