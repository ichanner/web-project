import {Server} from 'socket.io'
import {config} from '../config/settings.js'
import socketAuth from './auth.js'

function setupSockets(server, auth = {}) {
  const io = new Server(server, {
    cors: {
      origin: config.webOrigin,
      credentials: true
    }
  })

  io.use(socketAuth(auth))

  return io
}

export default setupSockets
