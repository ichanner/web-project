const createEvents = (io) => {
  const orderNew = (restaurantId, sessionId, order) => {
    io.to(`restaurant:${restaurantId}`).to(`session:${sessionId}`).emit('order:new', order);
  };

  const orderUpdated = (restaurantId, sessionId, order) => {
    io.to(`restaurant:${restaurantId}`).to(`session:${sessionId}`).emit('order:updated', order);
  };

  const tableClosed = (restaurantId, sessionId, table) => {
    io.to(`restaurant:${restaurantId}`).to(`session:${sessionId}`).emit('table:closed', table);
  };

  const serviceRequest = (restaurantId, sessionId, request) => {
    io.to(`restaurant:${restaurantId}`).to(`session:${sessionId}`).emit('service:request', request);
  };

  const serviceAck = (restaurantId, sessionId, request) => {
    io.to(`restaurant:${restaurantId}`).to(`session:${sessionId}`).emit('service:ack', request);
  };

  const menuSoldout = (restaurantId, item) => {
    io.to(`restaurant:${restaurantId}`).emit('menu:soldout', item);
  };

  const menuUpdated = (restaurantId, menu) => {
    io.to(`restaurant:${restaurantId}`).emit('menu:updated', menu);
  };

  return {orderNew, orderUpdated, tableClosed, serviceRequest, serviceAck, menuSoldout, menuUpdated};
};

export default createEvents;
