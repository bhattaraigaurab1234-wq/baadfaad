const router = require('express').Router();
const { searchUsers, sendRequest, respondRequest, getFriends, getPending } = require('../controllers/friend.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

router.use(authMiddleware);
router.get('/search',        searchUsers);
router.get('/',              getFriends);
router.get('/pending',       getPending);
router.post('/request',      sendRequest);
router.patch('/:id/respond', respondRequest);

module.exports = router;
