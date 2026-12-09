const validId = id => typeof id === 'string' && id.trim().length > 0

const socketAuth = ({ getStaff, verifyDinerToken } = {}) => {
  return async (socket, next) => {
    try {
      const { type, token } = socket.handshake.auth

      if (type === 'staff') {
        if (typeof getStaff !== 'function') {
          return next(new Error('Unauthorized'))
        }

        const staff = await getStaff(socket.request)
        if (
          !staff || !validId(staff.userId) || !validId(staff.restaurantId) ||
          !['manager', 'kitchen', 'server'].includes(staff.role)
        ) {
          return next(new Error('Unauthorized'))
        }

        socket.data.staff = {
          userId: staff.userId,
          restaurantId: staff.restaurantId,
          role: staff.role
        }
        await socket.join(`restaurant:${staff.restaurantId}`)
      }
      else if (type === 'diner') {
        if (typeof verifyDinerToken !== 'function') {
          return next(new Error('Unauthorized'))
        }
        if (typeof token !== 'string' || !token.trim()) {
          return next(new Error('Unauthorized'))
        }

        const diner = await verifyDinerToken(token, socket.request)
        if (!diner || !validId(diner.sessionId) || !validId(diner.restaurantId)) {
          return next(new Error('Unauthorized'))
        }

        socket.data.diner = {
          sessionId: diner.sessionId,
          restaurantId: diner.restaurantId
        }
        await socket.join(`session:${diner.sessionId}`)
      }
      else {
        return next(new Error('Unauthorized'))
      }

      next()
    }
    catch {
      next(new Error('Unauthorized'))
    }
  }
}

export default socketAuth
