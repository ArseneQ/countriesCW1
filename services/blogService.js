const db = require('../db');

class BlogService {
    static createPost(userId, title, content, countryName, visitDate) {
        return new Promise((resolve, reject) => {
            const query = `
                INSERT INTO blog_posts (user_id, title, content, country_name, visit_date) 
                VALUES (?, ?, ?, ?, ?)
            `;
            db.run(
                query,
                [userId, title, content, countryName, visitDate],
                function (err) {
                    if (err) {
                        reject(err);
                    } else {
                        resolve(this.lastID);
                    }
                }
            );
        });
    }

    static getPostById(postId) {
        return new Promise((resolve, reject) => {
            const query = `
                SELECT bp.*, u.username 
                FROM blog_posts bp
                JOIN users u ON bp.user_id = u.id
                WHERE bp.id = ?
            `;
            db.get(query, [postId], (err, row) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(row);
                }
            });
        });
    }

    static getAllPosts(page = 1, limit = 10, sortBy = 'newest') {
        return new Promise((resolve, reject) => {
            const offset = (page - 1) * limit;
            
            let orderClause;
            switch (sortBy) {
                case 'most_liked':
                    orderClause = `
                        (SELECT COUNT(*) FROM likes WHERE blog_post_id = bp.id AND is_like = 1) -
                        (SELECT COUNT(*) FROM likes WHERE blog_post_id = bp.id AND is_like = 0) DESC
                    `;
                    break;
                case 'most_commented':
                    orderClause = `
                        (SELECT COUNT(*) FROM comments WHERE blog_post_id = bp.id) DESC
                    `;
                    break;
                case 'newest':
                default:
                    orderClause = 'bp.created_at DESC';
            }
            
            const query = `
                SELECT bp.*, u.username,
                    (SELECT COUNT(*) FROM likes WHERE blog_post_id = bp.id AND is_like = 1) as like_count,
                    (SELECT COUNT(*) FROM likes WHERE blog_post_id = bp.id AND is_like = 0) as dislike_count,
                    (SELECT COUNT(*) FROM comments WHERE blog_post_id = bp.id) as comment_count
                FROM blog_posts bp
                JOIN users u ON bp.user_id = u.id
                ORDER BY ${orderClause}
                LIMIT ? OFFSET ?
            `;
            
            db.all(query, [limit, offset], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    db.get('SELECT COUNT(*) as total FROM blog_posts', (countErr, countResult) => {
                        if (countErr) {
                            reject(countErr);
                        } else {
                            resolve({
                                posts: rows,
                                total: countResult.total,
                                page,
                                limit,
                                totalPages: Math.ceil(countResult.total / limit)
                            });
                        }
                    });
                }
            });
        });
    }

    static updatePost(postId, userId, title, content, countryName, visitDate) {
        return new Promise((resolve, reject) => {
            const query = `
                UPDATE blog_posts 
                SET title = ?, content = ?, country_name = ?, visit_date = ?, updated_at = CURRENT_TIMESTAMP
                WHERE id = ? AND user_id = ?
            `;
            db.run(
                query,
                [title, content, countryName, visitDate, postId, userId],
                function (err) {
                    if (err) {
                        reject(err);
                    } else if (this.changes === 0) {
                        reject(new Error('Post not found or you do not have permission to update it'));
                    } else {
                        resolve(true);
                    }
                }
            );
        });
    }

    static deletePost(postId, userId) {
        return new Promise((resolve, reject) => {
            const query = 'DELETE FROM blog_posts WHERE id = ? AND user_id = ?';
            db.run(query, [postId, userId], function (err) {
                if (err) {
                    reject(err);
                } else if (this.changes === 0) {
                    reject(new Error('Post not found or you do not have permission to delete it'));
                } else {
                    resolve(true);
                }
            });
        });
    }

    static searchByCountry(countryName, page = 1, limit = 10) {
        return new Promise((resolve, reject) => {
            const offset = (page - 1) * limit;
            const searchTerm = `%${countryName}%`;
            
            const query = `
                SELECT bp.*, u.username,
                    (SELECT COUNT(*) FROM likes WHERE blog_post_id = bp.id AND is_like = 1) as like_count,
                    (SELECT COUNT(*) FROM likes WHERE blog_post_id = bp.id AND is_like = 0) as dislike_count
                FROM blog_posts bp
                JOIN users u ON bp.user_id = u.id
                WHERE bp.country_name LIKE ?
                ORDER BY bp.created_at DESC
                LIMIT ? OFFSET ?
            `;
            
            db.all(query, [searchTerm, limit, offset], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    db.get('SELECT COUNT(*) as total FROM blog_posts WHERE country_name LIKE ?', 
                        [searchTerm], (countErr, countResult) => {
                        if (countErr) {
                            reject(countErr);
                        } else {
                            resolve({
                                posts: rows,
                                total: countResult.total,
                                page,
                                limit,
                                totalPages: Math.ceil(countResult.total / limit)
                            });
                        }
                    });
                }
            });
        });
    }

    static searchByUsername(username, page = 1, limit = 10) {
        return new Promise((resolve, reject) => {
            const offset = (page - 1) * limit;
            const searchTerm = `%${username}%`;
            
            const query = `
                SELECT bp.*, u.username,
                    (SELECT COUNT(*) FROM likes WHERE blog_post_id = bp.id AND is_like = 1) as like_count,
                    (SELECT COUNT(*) FROM likes WHERE blog_post_id = bp.id AND is_like = 0) as dislike_count
                FROM blog_posts bp
                JOIN users u ON bp.user_id = u.id
                WHERE u.username LIKE ?
                ORDER BY bp.created_at DESC
                LIMIT ? OFFSET ?
            `;
            
            db.all(query, [searchTerm, limit, offset], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    db.get(`
                        SELECT COUNT(*) as total 
                        FROM blog_posts bp
                        JOIN users u ON bp.user_id = u.id
                        WHERE u.username LIKE ?
                    `, [searchTerm], (countErr, countResult) => {
                        if (countErr) {
                            reject(countErr);
                        } else {
                            resolve({
                                posts: rows,
                                total: countResult.total,
                                page,
                                limit,
                                totalPages: Math.ceil(countResult.total / limit)
                            });
                        }
                    });
                }
            });
        });
    }

    static getFollowingPosts(userId, page = 1, limit = 10) {
        return new Promise((resolve, reject) => {
            const offset = (page - 1) * limit;
            
            const query = `
                SELECT bp.*, u.username,
                    (SELECT COUNT(*) FROM likes WHERE blog_post_id = bp.id AND is_like = 1) as like_count,
                    (SELECT COUNT(*) FROM likes WHERE blog_post_id = bp.id AND is_like = 0) as dislike_count
                FROM blog_posts bp
                JOIN users u ON bp.user_id = u.id
                JOIN followers f ON f.following_id = bp.user_id
                WHERE f.follower_id = ?
                ORDER BY bp.created_at DESC
                LIMIT ? OFFSET ?
            `;
            
            db.all(query, [userId, limit, offset], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    db.get(`
                        SELECT COUNT(*) as total 
                        FROM blog_posts bp
                        JOIN followers f ON f.following_id = bp.user_id
                        WHERE f.follower_id = ?
                    `, [userId], (countErr, countResult) => {
                        if (countErr) {
                            reject(countErr);
                        } else {
                            resolve({
                                posts: rows,
                                total: countResult.total,
                                page,
                                limit,
                                totalPages: Math.ceil(countResult.total / limit)
                            });
                        }
                    });
                }
            });
        });
    }
}

module.exports = BlogService;