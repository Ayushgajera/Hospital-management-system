const router = require('express').Router();
const {
	sendMessage,
	getConversation,
	getMyConversations,
	getChatContacts,
	getChatContactById,
	markAsSeen,
	markConversationAsSeen
} = require('../controllers/messageController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.post('/', sendMessage);
router.get('/conversations', getMyConversations);
router.get('/contacts', getChatContacts);
router.get('/contacts/:userId', getChatContactById);
router.put('/conversation/:userId/seen', markConversationAsSeen);
router.get('/:userId', getConversation);
router.put('/:messageId/seen', markAsSeen);

module.exports = router;
