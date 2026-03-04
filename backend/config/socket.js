const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

let io;

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication required'));
    }
    try {
      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
      socket.userId = decoded.id;
      socket.userRole = decoded.role;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.userId}`);

    // Join personal and role rooms
    socket.join(`user_${socket.userId}`);
    socket.join(`role_${socket.userRole}`);

    // Queue events
    socket.on('join_queue', ({ doctorId, date }) => {
      socket.join(`queue_${doctorId}_${date}`);
    });

    socket.on('leave_queue', ({ doctorId, date }) => {
      socket.leave(`queue_${doctorId}_${date}`);
    });

    // Chat events
    socket.on('send_message', (data) => {
      io.to(`user_${data.receiverId}`).emit('new_message', {
        ...data,
        senderId: socket.userId
      });
    });

    socket.on('typing', ({ receiverId }) => {
      io.to(`user_${receiverId}`).emit('user_typing', { senderId: socket.userId });
    });

    socket.on('stop_typing', ({ receiverId }) => {
      io.to(`user_${receiverId}`).emit('user_stop_typing', { senderId: socket.userId });
    });

    socket.on('mark_seen', ({ messageId, senderId }) => {
      io.to(`user_${senderId}`).emit('message_seen', { messageId });
    });

    // WebRTC signaling
    socket.on('call_user', ({ to, offer, appointmentId }) => {
      io.to(`user_${to}`).emit('incoming_call', {
        from: socket.userId,
        offer,
        appointmentId
      });
    });

    socket.on('call_accepted', ({ to, answer }) => {
      io.to(`user_${to}`).emit('call_accepted', {
        from: socket.userId,
        answer
      });
    });

    socket.on('ice_candidate', ({ to, candidate }) => {
      io.to(`user_${to}`).emit('ice_candidate', {
        from: socket.userId,
        candidate
      });
    });

    socket.on('end_call', ({ to }) => {
      io.to(`user_${to}`).emit('call_ended', { from: socket.userId });
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.userId}`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized');
  }
  return io;
};

module.exports = { initSocket, getIO };
