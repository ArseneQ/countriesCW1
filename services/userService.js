const db = require('../db');
const bcrypt = require('bcryptjs');

class UserService {
    static registerUser(username, email, password) {
        return new Promise((resolve, reject) => {
            const hashedPassword = bcrypt.hashSync(password, 10);
            db.run(
                `INSERT INTO users (username, email, password) VALUES (?, ?, ?)`,
                [username, email, hashedPassword],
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

    static findUserByUsername(username) {
        return new Promise((resolve, reject) => {
            db.get(
                `SELECT * FROM users WHERE username = ?`,
                [username],
                (err, row) => {
                    if (err) {
                        reject(err);
                    } else {
                        resolve(row); 
                    }
                }
            );
        });
    }

    static findUserById(userId) {
        return new Promise((resolve, reject) => {
            db.get(
                `SELECT id, username, email, created_at FROM users WHERE id = ?`,
                [userId],
                (err, row) => {
                    if (err) {
                        reject(err);
                    } else {
                        resolve(row); 
                    }
                }
            );
        });
    }

    static findUserByEmail(email) {
        return new Promise((resolve, reject) => {
            db.get(
                `SELECT * FROM users WHERE email = ?`,
                [email],
                (err, row) => {
                    if (err) {
                        reject(err);
                    } else {
                        resolve(row); 
                    }
                }
            );
        });
    }

    static getUserProfile(userId) {
        return new Promise((resolve, reject) => {
            this.findUserById(userId)
                .then(user => {
                    if (!user) {
                        resolve(null);
                        return;
                    }

                    db.get(
                        'SELECT COUNT(*) as post_count FROM blog_posts WHERE user_id = ?',
                        [userId],
                        (err, postResult) => {
                            if (err) {
                                reject(err);
                                return;
                            }

                            db.get(
                                'SELECT COUNT(*) as follower_count FROM followers WHERE following_id = ?',
                                [userId],
                                (err, followerResult) => {
                                    if (err) {
                                        reject(err);
                                        return;
                                    }


                                    db.get(
                                        'SELECT COUNT(*) as following_count FROM followers WHERE follower_id = ?',
                                        [userId],
                                        (err, followingResult) => {
                                            if (err) {
                                                reject(err);
                                                return;
                                            }

                                            resolve({
                                                ...user,
                                                post_count: postResult.post_count,
                                                follower_count: followerResult.follower_count,
                                                following_count: followingResult.following_count
                                            });
                                        }
                                    );
                                }
                            );
                        }
                    );
                })
                .catch(err => reject(err));
        });
    }

    static updateUserProfile(userId, userData) {
        return new Promise((resolve, reject) => {
            const { username, email, password } = userData;
            
            let updateFields = [];
            let params = [];
            
            if (username) {
                updateFields.push('username = ?');
                params.push(username);
            }
            
            if (email) {
                updateFields.push('email = ?');
                params.push(email);
            }
            
            if (password) {
                updateFields.push('password = ?');
                params.push(bcrypt.hashSync(password, 10));
            }
            
            if (updateFields.length === 0) {
                resolve(false);
                return;
            }
            
            params.push(userId);
            
            const query = `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`;
            
            db.run(query, params, function(err) {
                if (err) {
                    reject(err);
                } else if (this.changes === 0) {
                    resolve(false);
                } else {
                    resolve(true);
                }
            });
        });
    }
}

module.exports = UserService;