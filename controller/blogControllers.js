const BlogService = require('../services/blogService');
const CommentService = require('../services/commentService');
const LikeService = require('../services/likeService');
const FollowService = require('../services/followService');

class BlogController {
    static async createPost(req, res) {
        try {
            const { title, content, countryName, visitDate } = req.body;
            const userId = req.session.userId;
            
            if (!title || !content || !countryName || !visitDate) {
                return res.status(400).json({ error: 'All fields are required' });
            }
            
            const postId = await BlogService.createPost(
                userId, title, content, countryName, visitDate
            );
            
            res.status(201).json({ 
                success: true, 
                message: 'Blog post created successfully',
                postId 
            });
        } catch (error) {
            console.error('Error creating blog post:', error);
            res.status(500).json({ error: 'Error creating blog post' });
        }
    }
    
    static async getAllPosts(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const sortBy = req.query.sortBy || 'newest';
            
            const result = await BlogService.getAllPosts(page, limit, sortBy);
            
            res.json(result);
        } catch (error) {
            console.error('Error fetching blog posts:', error);
            res.status(500).json({ error: 'Error fetching blog posts' });
        }
    }
    
    static async getPostById(req, res) {
        try {
            const postId = req.params.id;
            const userId = req.session.userId; 
            
            const post = await BlogService.getPostById(postId);
            
            if (!post) {
                return res.status(404).json({ error: 'Blog post not found' });
            }
            
            const comments = await CommentService.getCommentsByPostId(postId);
            
            const likesCount = await LikeService.getLikesCount(postId);
            
            let userLikeStatus = null;
            if (userId) {
                userLikeStatus = await LikeService.getUserLikeStatus(postId, userId);
                
                if (userId !== post.user_id) {
                    post.isFollowing = await FollowService.isFollowing(userId, post.user_id);
                }
            }
            
            res.json({
                post,
                comments,
                likesCount,
                userLikeStatus
            });
        } catch (error) {
            console.error('Error fetching blog post:', error);
            res.status(500).json({ error: 'Error fetching blog post' });
        }
    }
    
    static async updatePost(req, res) {
        try {
            const postId = req.params.id;
            const userId = req.session.userId;
            const { title, content, countryName, visitDate } = req.body;
            
            if (!title || !content || !countryName || !visitDate) {
                return res.status(400).json({ error: 'All fields are required' });
            }
            
            await BlogService.updatePost(
                postId, userId, title, content, countryName, visitDate
            );
            
            res.json({ success: true, message: 'Blog post updated successfully' });
        } catch (error) {
            console.error('Error updating blog post:', error);
            
            if (error.message.includes('permission')) {
                return res.status(403).json({ error: error.message });
            }
            
            res.status(500).json({ error: 'Error updating blog post' });
        }
    }
    
    static async deletePost(req, res) {
        try {
            const postId = req.params.id;
            const userId = req.session.userId;
            
            await BlogService.deletePost(postId, userId);
            
            res.json({ success: true, message: 'Blog post deleted successfully' });
        } catch (error) {
            console.error('Error deleting blog post:', error);
            
            if (error.message.includes('permission')) {
                return res.status(403).json({ error: error.message });
            }
            
            res.status(500).json({ error: 'Error deleting blog post' });
        }
    }
    

    static async searchByCountry(req, res) {
        try {
            const { country } = req.query;
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            
            if (!country) {
                return res.status(400).json({ error: 'Country name is required' });
            }
            
            const result = await BlogService.searchByCountry(country, page, limit);
            
            res.json(result);
        } catch (error) {
            console.error('Error searching blog posts by country:', error);
            res.status(500).json({ error: 'Error searching blog posts' });
        }
    }
    
    static async searchByUsername(req, res) {
        try {
            const { username } = req.query;
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            
            if (!username) {
                return res.status(400).json({ error: 'Username is required' });
            }
            
            const result = await BlogService.searchByUsername(username, page, limit);
            
            res.json(result);
        } catch (error) {
            console.error('Error searching blog posts by username:', error);
            res.status(500).json({ error: 'Error searching blog posts' });
        }
    }
    

    static async getFollowingPosts(req, res) {
        try {
            const userId = req.session.userId;
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            
            const result = await BlogService.getFollowingPosts(userId, page, limit);
            
            res.json(result);
        } catch (error) {
            console.error('Error fetching following posts:', error);
            res.status(500).json({ error: 'Error fetching following posts' });
        }
    }
}

class CommentController {

    static async addComment(req, res) {
        try {
            const { blogPostId, content } = req.body;
            const userId = req.session.userId;
            
            if (!blogPostId || !content) {
                return res.status(400).json({ error: 'Blog post ID and content are required' });
            }
            
            const commentId = await CommentService.addComment(blogPostId, userId, content);
            
            const comments = await CommentService.getCommentsByPostId(blogPostId);
            const newComment = comments.find(comment => comment.id === commentId);
            
            res.status(201).json({ 
                success: true, 
                message: 'Comment added successfully',
                comment: newComment
            });
        } catch (error) {
            console.error('Error adding comment:', error);
            res.status(500).json({ error: 'Error adding comment' });
        }
    }
    
    static async deleteComment(req, res) {
        try {
            const commentId = req.params.id;
            const userId = req.session.userId;
            
            await CommentService.deleteComment(commentId, userId);
            
            res.json({ success: true, message: 'Comment deleted successfully' });
        } catch (error) {
            console.error('Error deleting comment:', error);
            
            if (error.message.includes('permission')) {
                return res.status(403).json({ error: error.message });
            }
            
            res.status(500).json({ error: 'Error deleting comment' });
        }
    }
}

class LikeController {
    static async toggleLike(req, res) {
        try {
            const { blogPostId, isLike } = req.body;
            const userId = req.session.userId;
            
            if (blogPostId === undefined || isLike === undefined) {
                return res.status(400).json({ error: 'Blog post ID and like status are required' });
            }
            
            const result = await LikeService.toggleLike(blogPostId, userId, isLike);
            
            const likesCount = await LikeService.getLikesCount(blogPostId);
            
            res.json({ 
                success: true, 
                action: result.action,
                likesCount
            });
        } catch (error) {
            console.error('Error toggling like/dislike:', error);
            res.status(500).json({ error: 'Error toggling like/dislike' });
        }
    }
}

module.exports = {
    BlogController,
    CommentController,
    LikeController
};