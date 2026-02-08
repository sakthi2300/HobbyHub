const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const Message = require('./models/Message');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

function initSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST']
    }
  });

  io.use((socket, next) => {
    // Optional JWT auth via query token for socket connections
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;
    if (!token) return next(); // allow unauth for now
    try {
      const payload = jwt.verify(token, JWT_SECRET);
      socket.userId = payload.userId;
    } catch (e) {
      // ignore invalid token for socket, can still join open rooms
    }
    next();
  });

  io.on('connection', (socket) => {
    // register user socket on connect
    if (socket.userId) {
      socket.join(`user_${socket.userId}`);
    }
    socket.on('join_room', (roomId) => {
      if (roomId) socket.join(roomId);
    });

    socket.on('send_message', async (payload) => {
      // payload: { roomId, text, senderId, receiverId?, groupId? }
      const { roomId, text, senderId, receiverId, groupId } = payload || {};
      if (!text || !senderId || !roomId) return;

      // Validate ObjectIds to avoid CastError
      if (!mongoose.Types.ObjectId.isValid(senderId)) return;
      if (receiverId && !mongoose.Types.ObjectId.isValid(receiverId)) return;
      if (groupId && !mongoose.Types.ObjectId.isValid(groupId)) return;

      const message = new Message({ senderId, receiverId, groupId, text });
      await message.save();

      io.to(roomId).emit('receive_message', {
        _id: message._id,
        text: message.text,
        senderId: message.senderId,
        receiverId: message.receiverId,
        groupId: message.groupId,
        timestamp: message.timestamp
      });
    });

    // private_message: direct user-to-user
    socket.on('private_message', async ({ toUserId, text }) => {
      if (!socket.userId || !toUserId || !text) return;
      if (!mongoose.Types.ObjectId.isValid(toUserId)) return;
      const message = new Message({ senderId: socket.userId, receiverId: toUserId, text });
      await message.save();
      // emit to both parties
      io.to(`user_${toUserId}`).emit('private_message', message);
      io.to(`user_${socket.userId}`).emit('private_message', message);
    });

    // group_message: broadcast within group room
    socket.on('group_message', async ({ groupId, text }) => {
      if (!socket.userId || !groupId || !text) return;
      if (!mongoose.Types.ObjectId.isValid(groupId)) return;
      const message = new Message({ senderId: socket.userId, groupId, text });
      await message.save();
      io.to(`group_${groupId}`).emit('group_message', message);
    });

    socket.on('join_group', (groupId) => {
      if (groupId) socket.join(`group_${groupId}`);
    });
  });

  return io;
}

module.exports = { initSocket };


