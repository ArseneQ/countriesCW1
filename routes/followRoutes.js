const express = require('express');
const router = express.Router();
const FollowController = require('../controller/followController');
const sessionMiddleware = require('../middleware/sessionMiddleware');

router.use(sessionMiddleware);

router.post('/follow', FollowController.followUser);
router.post('/unfollow', FollowController.unfollowUser);
router.get('/followers', FollowController.getFollowers);
router.get('/followers/:userId', FollowController.getFollowers);
router.get('/following', FollowController.getFollowing);
router.get('/following/:userId', FollowController.getFollowing);
router.get('/status/:userId', FollowController.checkFollowStatus);

module.exports = router;