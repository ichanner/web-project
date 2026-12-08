import {Server} from 'socket.io';
import {config} from '../config/settings.js';

const setupSockets = (server) => {
  const io = new Server(server, {
    cors: {
      origin: config.webOrigin,
      credentials: true
    }
  });

  return io;
};

export default setupSockets;
