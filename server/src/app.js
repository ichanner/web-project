import http from 'http'
import express from 'express'
import cors from 'cors'
import {config} from './config/settings.js'
import {dbConnection} from './config/mongoConnection.js'
import setupSockets from './realtime/index.js'

const app = express()

app.set('trust proxy', 1)
app.use(cors({origin: config.webOrigin, credentials: true}))
app.use(express.json({limit: '1mb'}))

app.get('/api/health', (req, res) => {
  res.json({status: 'ok'})
})

app.use((req, res) => {
  res.status(404).json({error: 'Route not found'})
})

app.use((error, req, res, next) => {
  console.log(`Request failed: ${error.message}`)
  res.status(500).json({error: 'Something went wrong on the server'})
})

const start = async () => {
  await dbConnection()
  console.log(`Connected to MongoDB database "${config.databaseName}"`)

  const server = http.createServer(app)
  const io = setupSockets(server)
  app.set('io', io)

  server.listen(config.port, () => {
    console.log(`TableTap API listening on port ${config.port}`)
  })
}

start().catch((error) => {
  console.error(`Startup error: ${error.message}`)
  process.exit(1)
})

export default app
