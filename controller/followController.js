const FollowService = require('../services/followService');
const UserService = require('../services/userService');

class FollowController {
    static async followUser(req, res) {
        try {
            const { followingId } = req.body;
            const followerId = req.session.userId;
            
            if (!followingId) {
                return res.status(400).json({ error: 'User ID to follow is required' });
            }
            
            const userToFollow = await UserService.findUserById(followingId);
            if (!userToFollow) {
                return res.status(404).json({ error: 'User to follow not found' });
            }
            
            const result = await FollowService.followUser(followerId, followingId);
            
            res.json({ 
                success: true, 
                message: result.alreadyFollowing ? 
                    'You are already following this user' : 
                    `You are now following ${userToFollow.username}`,
                alreadyFollowing: result.alreadyFollowing
            });
        } catch (error) {
            console.error('Error following user:', error);
            
            if (error.message.includes('cannot follow yourself')) {
                return res.status(400).json({ error: error.message });
            }
            
            res.status(500).json({ error: 'Error following user' });
        }
    }
    
    static async unfollowUser(req, res) {
        try {
            const { followingId } = req.body;
            const followerId = req.session.userId;
            
            if (!followingId) {
                return res.status(400).json({ error: 'User ID to unfollow is required' });
            }
            
            const userToUnfollow = await UserService.findUserById(followingId);
            if (!userToUnfollow) {
                return res.status(404).json({ error: 'User to unfollow not found' });
            }
            
            const result = await FollowService.unfollowUser(followerId, followingId);
            
            res.json({ 
                success: result.success, 
                message: result.success ? 
                    `You have unfollowed ${userToUnfollow.username}` : 
                    `You were not following ${userToUnfollow.username}`
            });
        } catch (error) {
            console.error('Error unfollowing user:', error);
            res.status(500).json({ error: 'Error unfollowing user' });
        }
    }
    

    static async getFollowers(req, res) {
        try {
            const userId = req.params.userId || req.session.userId;
            
            const followers = await FollowService.getFollowers(userId);
            
            res.json({ followers });
        } catch (error) {
            console.error('Error getting followers:', error);
            res.status(500).json({ error: 'Error getting followers' });
        }
    }
    

    static async getFollowing(req, res) {
        try {
            const userId = req.params.userId || req.session.userId;
            
            const following = await FollowService.getFollowing(userId);
            
            res.json({ following });
        } catch (error) {
            console.error('Error getting following:', error);
            res.status(500).json({ error: 'Error getting following' });
        }
    }

    static async checkFollowStatus(req, res) {
        try {
            const followerId = req.session.userId;
            const followingId = req.params.userId;
            
            if (!followingId) {
                return res.status(400).json({ error: 'User ID is required' });
            }
            
            const isFollowing = await FollowService.isFollowing(followerId, followingId);
            
            res.json({ isFollowing });
        } catch (error) {
            console.error('Error checking follow status:', error);
            res.status(500).json({ error: 'Error checking follow status' });
        }
    }
}

module.exports = FollowController;