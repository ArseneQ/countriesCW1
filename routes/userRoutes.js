
const express = require('express');
const router = express.Router();
const UserController = require('../controller/userController');
const sessionMiddleware = require('../middleware/sessionMiddleware');


router.post('/register', UserController.register);
router.post('/login', UserController.login);
router.get('/profile/:id', UserController.getUserProfile);


router.post('/logout', sessionMiddleware, UserController.logout);
router.get('/me', sessionMiddleware, UserController.getCurrentUser);
router.get('/profile', sessionMiddleware, UserController.getUserProfile);
router.put('/profile', sessionMiddleware, UserController.updateProfile);

module.exports = router;