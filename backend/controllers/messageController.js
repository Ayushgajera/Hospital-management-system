const Message = require('../models/Message');
const User = require('../models/User');
const { getIO } = require('../config/socket');

const buildConversationId = (userA, userB) => [userA.toString(), userB.toString()].sort().join('_');

const emitSeenEvents = (io, senderId, messageIds) => {
  messageIds.forEach((messageId) => {
    io.to(`user_${senderId}`).emit('message_seen', { messageId });
  });
};

const sendMessage = async (req, res) => {
  try {
    const { receiverId, content, messageType } = req.body;
    const senderId = req.user._id.toString();
    const trimmedContent = typeof content === 'string' ? content.trim() : '';

    if (!receiverId) {
      return res.status(400).json({ success: false, message: 'Receiver is required' });
    }

    if (!trimmedContent) {
      return res.status(400).json({ success: false, message: 'Message content is required' });
    }

    if (receiverId === senderId) {
      return res.status(400).json({ success: false, message: 'Cannot message yourself' });
    }

    const receiver = await User.findOne({ _id: receiverId, isActive: true }).select('_id');
    if (!receiver) {
      return res.status(404).json({ success: false, message: 'Receiver not found' });
    }

    const conversationId = buildConversationId(senderId, receiverId);

    const message = await Message.create({
      sender: senderId,
      receiver: receiverId,
      conversationId,
      content: trimmedContent,
      messageType: messageType || 'text'
    });

    const populated = await Message.findById(message._id)
      .populate('sender', 'name avatar role')
      .populate('receiver', 'name avatar role');

    let io;
    try {
      io = getIO();
    } catch {
      io = null;
    }

    if (io) {
      io.to(`user_${receiverId}`).emit('new_message', populated);
      io.to(`user_${senderId}`).emit('new_message', populated);
    }

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getConversation = async (req, res) => {
  try {
    const { userId } = req.params;
    const page = Math.max(parseInt(req.query.page || '1', 10), 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit || '50', 10), 1), 100);
    const conversationId = buildConversationId(req.user._id, userId);

    const total = await Message.countDocuments({ conversationId });
    const messages = await Message.find({ conversationId })
      .populate('sender', 'name avatar role')
      .populate('receiver', 'name avatar role')
      .sort({ createdAt: 1 })
      .skip((page - 1) * limit).limit(parseInt(limit));

    const unseenMessages = await Message.find(
      { conversationId, receiver: req.user._id, isSeen: false },
      { _id: 1, sender: 1 }
    );

    if (unseenMessages.length > 0) {
      await Message.updateMany(
        { _id: { $in: unseenMessages.map((message) => message._id) } },
        { isSeen: true, seenAt: new Date() }
      );

      let io;
      try {
        io = getIO();
      } catch {
        io = null;
      }

      if (io) {
        const senderToMessageIds = unseenMessages.reduce((acc, message) => {
          const senderId = message.sender.toString();
          if (!acc[senderId]) acc[senderId] = [];
          acc[senderId].push(message._id.toString());
          return acc;
        }, {});

        Object.entries(senderToMessageIds).forEach(([senderId, messageIds]) => {
          emitSeenEvents(io, senderId, messageIds);
        });
      }
    }

    res.json({ success: true, data: { messages, total, page, pages: Math.ceil(total / limit) } });
  } catch (error) {
    console.error('Get conversation error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getMyConversations = async (req, res) => {
  try {
    const userId = req.user._id.toString();

    const conversations = await Message.aggregate([
      { $match: { $or: [{ sender: req.user._id }, { receiver: req.user._id }] } },
      { $sort: { createdAt: -1 } },
      { $group: {
        _id: '$conversationId',
        lastMessage: { $first: '$$ROOT' },
        unreadCount: { $sum: { $cond: [{ $and: [{ $eq: ['$receiver', req.user._id] }, { $eq: ['$isSeen', false] }] }, 1, 0] } }
      }},
      { $sort: { 'lastMessage.createdAt': -1 } }
    ]);

    // Populate participant info
    const populated = await Promise.all(conversations.map(async (conv) => {
      const otherUserId = conv._id.split('_').find(id => id !== userId);
      const otherUser = await User.findById(otherUserId).select('name avatar role');
      return { conversationId: conv._id, participant: otherUser, lastMessage: conv.lastMessage, unreadCount: conv.unreadCount };
    }));

    res.json({ success: true, data: populated });
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getChatContacts = async (req, res) => {
  try {
    const { query = '', role, limit = 20 } = req.query;
    const parsedLimit = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);

    const filters = {
      _id: { $ne: req.user._id },
      isActive: true
    };

    if (role) {
      filters.role = role;
    }

    if (query) {
      const safeQuery = query.trim();
      filters.$or = [
        { name: { $regex: safeQuery, $options: 'i' } },
        { email: { $regex: safeQuery, $options: 'i' } }
      ];
    }

    const users = await User.find(filters)
      .select('name email avatar role')
      .sort({ name: 1 })
      .limit(parsedLimit);

    res.json({ success: true, data: users });
  } catch (error) {
    console.error('Get chat contacts error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getChatContactById = async (req, res) => {
  try {
    const user = await User.findOne({
      _id: req.params.userId,
      isActive: true
    }).select('name email avatar role');

    if (!user || user._id.toString() === req.user._id.toString()) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({ success: true, data: user });
  } catch (error) {
    console.error('Get chat contact by id error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const markAsSeen = async (req, res) => {
  try {
    const message = await Message.findOneAndUpdate(
      { _id: req.params.messageId, receiver: req.user._id },
      { isSeen: true, seenAt: new Date() },
      { new: true }
    );
    if (!message) return res.status(404).json({ success: false, message: 'Message not found' });

    let io;
    try {
      io = getIO();
    } catch {
      io = null;
    }

    if (io) {
      io.to(`user_${message.sender.toString()}`).emit('message_seen', { messageId: message._id.toString() });
    }

    res.json({ success: true, data: message });
  } catch (error) {
    console.error('Mark seen error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const markConversationAsSeen = async (req, res) => {
  try {
    const conversationId = buildConversationId(req.user._id, req.params.userId);

    const unseenMessages = await Message.find(
      { conversationId, receiver: req.user._id, isSeen: false },
      { _id: 1, sender: 1 }
    );

    if (unseenMessages.length === 0) {
      return res.json({ success: true, data: { messageIds: [] } });
    }

    const messageIds = unseenMessages.map((message) => message._id);
    await Message.updateMany(
      { _id: { $in: messageIds } },
      { isSeen: true, seenAt: new Date() }
    );

    let io;
    try {
      io = getIO();
    } catch {
      io = null;
    }

    if (io) {
      const senderToMessageIds = unseenMessages.reduce((acc, message) => {
        const senderId = message.sender.toString();
        if (!acc[senderId]) acc[senderId] = [];
        acc[senderId].push(message._id.toString());
        return acc;
      }, {});

      Object.entries(senderToMessageIds).forEach(([senderId, ids]) => {
        emitSeenEvents(io, senderId, ids);
      });
    }

    res.json({ success: true, data: { messageIds: messageIds.map((id) => id.toString()) } });
  } catch (error) {
    console.error('Mark conversation as seen error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  sendMessage,
  getConversation,
  getMyConversations,
  getChatContacts,
  getChatContactById,
  markAsSeen,
  markConversationAsSeen
};
