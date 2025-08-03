const db = require('../db');

class LikeService {
    static toggleLike(blogPostId, userId, isLike) {
        return new Promise((resolve, reject) => {
            db.get(
                'SELECT * FROM likes WHERE blog_post_id = ? AND user_id = ?',
                [blogPostId, userId],
                (err, row) => {
                    if (err) {
                        reject(err);
                        return;
                    }

                    if (row) {
                        if (row.is_like === isLike) {
                            db.run(
                                'DELETE FROM likes WHERE blog_post_id = ? AND user_id = ?',
                                [blogPostId, userId],
                                function(deleteErr) {
                                    if (deleteErr) {
                                        reject(deleteErr);
                                    } else {
                                        resolve({ action: 'removed' });
                                    }
                                }
                            );
                        } else {
                            db.run(
                                'UPDATE likes SET is_like = ? WHERE blog_post_id = ? AND user_id = ?',
                                [isLike, blogPostId, userId],
                                function(updateErr) {
                                    if (updateErr) {
                                        reject(updateErr);
                                    } else {
                                        resolve({ action: 'updated', isLike });
                                    }
                                }
                            );
                        }
                    } else {
                        db.run(
                            'INSERT INTO likes (blog_post_id, user_id, is_like) VALUES (?, ?, ?)',
                            [blogPostId, userId, isLike],
                            function(insertErr) {
                                if (insertErr) {
                                    reject(insertErr);
                                } else {
                                    resolve({ action: 'added', isLike });
                                }
                            }
                        );
                    }
                }
            );
        });
    }

    static getLikesCount(blogPostId) {
        return new Promise((resolve, reject) => {
            const query = `
                SELECT 
                    SUM(CASE WHEN is_like = 1 THEN 1 ELSE 0 END) as likes,
                    SUM(CASE WHEN is_like = 0 THEN 1 ELSE 0 END) as dislikes
                FROM likes
                WHERE blog_post_id = ?
            `;
            db.get(query, [blogPostId], (err, row) => {
                if (err) {
                    reject(err);
                } else {
                    resolve({
                        likes: row ? (row.likes || 0) : 0,
                        dislikes: row ? (row.dislikes || 0) : 0
                    });
                }
            });
        });
    }

    static getUserLikeStatus(blogPostId, userId) {
        return new Promise((resolve, reject) => {
            if (!userId) {
                resolve(null);
                return;
            }
            
            const query = 'SELECT is_like FROM likes WHERE blog_post_id = ? AND user_id = ?';
            db.get(query, [blogPostId, userId], (err, row) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(row ? row.is_like : null);
                }
            });
        });
    }
}

module.exports = LikeService;