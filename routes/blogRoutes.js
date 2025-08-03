const express = require('express');
const router = express.Router();
const { BlogController, CommentController, LikeController } = require('../controller/blogControllers');
const sessionMiddleware = require('../middleware/sessionMiddleware');


router.get('/posts', BlogController.getAllPosts);
router.get('/posts/:id', BlogController.getPostById);
router.get('/search/country', BlogController.searchByCountry);
router.get('/search/user', BlogController.searchByUsername);


router.post('/posts', sessionMiddleware, BlogController.createPost);
router.put('/posts/:id', sessionMiddleware, BlogController.updatePost);
router.delete('/posts/:id', sessionMiddleware, BlogController.deletePost);
router.get('/following/posts', sessionMiddleware, BlogController.getFollowingPosts);


router.post('/comments', sessionMiddleware, CommentController.addComment);
router.delete('/comments/:id', sessionMiddleware, CommentController.deleteComment);


router.post('/likes', sessionMiddleware, LikeController.toggleLike);

module.exports = router;