const Notification = require('../models/Notification');

let io;

const setIO = (socketIO) => {
  io = socketIO;
};

const sendNotification = async ({ recipient, sender, type, title, message, data }) => {
  try {
    const notification = await Notification.create({
      recipient,
      sender,
      type,
      title,
      message,
      data
    });

    if (io) {
      io.to(`user_${recipient}`).emit('new_notification', notification);
    }

    return notification;
  } catch (error) {
    console.error('Error sending notification:', error);
  }
};

const broadcastToRole = async (role, { sender, type, title, message, data }) => {
  const User = require('../models/User');
  try {
    const users = await User.find({ role, isActive: true }).select('_id');
    const notifications = await Promise.all(
      users.map(user =>
        Notification.create({
          recipient: user._id,
          sender,
          type,
          title,
          message,
          data
        })
      )
    );

    if (io) {
      io.to(`role_${role}`).emit('new_notification', { type, title, message, data });
    }

    return notifications;
  } catch (error) {
    console.error('Error broadcasting notification:', error);
  }
};

module.exports = { sendNotification, broadcastToRole, setIO };
