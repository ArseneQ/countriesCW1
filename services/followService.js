const db = require('../db');

class FollowService {
    static followUser(followerId, followingId) {
        return new Promise((resolve, reject) => {
            db.get(
                'SELECT * FROM followers WHERE follower_id = ? AND following_id = ?',
                [followerId, followingId],
                (err, row) => {
                    if (err) {
                        reject(err);
                        return;
                    }

                    if (followerId === followingId) {
                        reject(new Error('You cannot follow yourself'));
                        return;
                    }

                    if (row) {
                        resolve({ alreadyFollowing: true });
                    } else {
                        db.run(
                            'INSERT INTO followers (follower_id, following_id) VALUES (?, ?)',
                            [followerId, followingId],
                            function(insertErr) {
                                if (insertErr) {
                                    reject(insertErr);
                                } else {
                                    resolve({ alreadyFollowing: false, success: true });
                                }
                            }
                        );
                    }
                }
            );
        });
    }

    static unfollowUser(followerId, followingId) {
        return new Promise((resolve, reject) => {
            db.run(
                'DELETE FROM followers WHERE follower_id = ? AND following_id = ?',
                [followerId, followingId],
                function(err) {
                    if (err) {
                        reject(err);
                    } else if (this.changes === 0) {
                        resolve({ success: false, reason: 'Not following' });
                    } else {
                        resolve({ success: true });
                    }
                }
            );
        });
    }

    static getFollowers(userId) {
        return new Promise((resolve, reject) => {
            const query = `
                SELECT u.id, u.username, u.created_at
                FROM followers f
                JOIN users u ON f.follower_id = u.id
                WHERE f.following_id = ?
                ORDER BY f.created_at DESC
            `;
            db.all(query, [userId], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows || []);
                }
            });
        });
    }

    static getFollowing(userId) {
        return new Promise((resolve, reject) => {
            const query = `
                SELECT u.id, u.username, u.created_at
                FROM followers f
                JOIN users u ON f.following_id = u.id
                WHERE f.follower_id = ?
                ORDER BY f.created_at DESC
            `;
            db.all(query, [userId], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows || []);
                }
            });
        });
    }

    static isFollowing(followerId, followingId) {
        return new Promise((resolve, reject) => {
            const query = 'SELECT 1 FROM followers WHERE follower_id = ? AND following_id = ?';
            db.get(query, [followerId, followingId], (err, row) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(!!row);
                }
            });
        });
    }
}

module.exports = FollowService;