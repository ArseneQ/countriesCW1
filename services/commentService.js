const db = require('../db');

class CommentService {
    static addComment(blogPostId, userId, content) {
        return new Promise((resolve, reject) => {
            const query = `
                INSERT INTO comments (blog_post_id, user_id, content)
                VALUES (?, ?, ?)
            `;
            db.run(query, [blogPostId, userId, content], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve(this.lastID);
                }
            });
        });
    }

    static getCommentsByPostId(blogPostId) {
        return new Promise((resolve, reject) => {
            const query = `
                SELECT c.*, u.username
                FROM comments c
                JOIN users u ON c.user_id = u.id
                WHERE c.blog_post_id = ?
                ORDER BY c.created_at DESC
            `;
            db.all(query, [blogPostId], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows || []);
                }
            });
        });
    }

    static deleteComment(commentId, userId) {
        return new Promise((resolve, reject) => {
            const query = 'DELETE FROM comments WHERE id = ? AND user_id = ?';
            db.run(query, [commentId, userId], function(err) {
                if (err) {
                    reject(err);
                } else if (this.changes === 0) {
                    reject(new Error('Comment not found or you do not have permission to delete it'));
                } else {
                    resolve(true);
                }
            });
        });
    }
}

module.exports = CommentService;