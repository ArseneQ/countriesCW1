const bcrypt = require('bcryptjs');
const UserService = require('../services/userService');
const ApiKeyService = require('../services/keyService');
const BlogService = require('../services/blogService');

class UserController {
    static async register(req, res) {
        const { username, email, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password are required' });
        }

        try {
            const existingUser = await UserService.findUserByUsername(username);
            if (existingUser) {
                return res.status(400).json({ error: 'User already exists' });
            }

            if (email) {
                const existingEmail = await UserService.findUserByEmail(email);
                if (existingEmail) {
                    return res.status(400).json({ error: 'Email already in use' });
                }
            }

            const userId = await UserService.registerUser(username, email, password);
            req.session.userId = userId;
            res.status(201).json({ message: 'User registered successfully' });
        } catch (error) {
            console.error('Error registering user:', error);
            res.status(500).json({ error: 'Error registering user' });
        }
    }

    static async login(req, res) {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password are required' });
        }

        try {
            const user = await UserService.findUserByUsername(username);
            if (!user) {
                return res.status(400).json({ error: 'Invalid username or password' });
            }

            const passwordMatch = bcrypt.compareSync(password, user.password);
            if (!passwordMatch) {
                return res.status(400).json({ error: 'Invalid username or password' });
            }

            req.session.userId = user.id;
            
            const { id, username: name, email, created_at } = user;
            
            res.json({ 
                message: 'Login successful',
                user: { id, username: name, email, created_at }
            });
        } catch (error) {
            console.error('Error logging in:', error);
            res.status(500).json({ error: 'Error logging in' });
        }
    }
    
    static async logout(req, res) {
        req.session.destroy((err) => {
            if (err) {
                return res.status(500).json({ error: 'Error logging out' });
            }
            res.json({ message: 'Logged out successfully' });
        });
    }

    // static async request_key(req, res) {
    //     try {
    //         const userId = req.session.userId;
    //         const apiKey = await ApiKeyService.generateApiKey(userId);
    //         res.status(200).json({ apiKey });
    //     } catch (error) {
    //         console.error('Error generating API key:', error);
    //         res.status(500).json({ error: 'Error generating API key' });
    //     }
    // }

    // static async get_keys(req, res) {
    //     try {
    //         const userId = req.session.userId;  
    //         const apiKeys = await ApiKeyService.getApiKeys(userId); 
    
    //         if (apiKeys.length === 0) {
    //             return res.status(404).json({ error: 'No API keys found for this user.' });
    //         }
    
    //         res.status(200).json({ apiKeys: apiKeys }); 
    //     } catch (error) {
    //         console.error('Error fetching API keys:', error);
    //         res.status(500).json({ error: 'Error fetching API keys' });
    //     }
    // }
    
    static async getUserProfile(req, res) {
        try {
            const userId = req.params.id || req.session.userId;
            
            if (!userId) {
                return res.status(400).json({ error: 'User ID is required' });
            }
            
            const userProfile = await UserService.getUserProfile(userId);
            
            if (!userProfile) {
                return res.status(404).json({ error: 'User not found' });
            }
            
            const page = 1;
            const limit = 5; 
            const userPosts = await BlogService.searchByUsername(userProfile.username, page, limit);
            
            res.json({
                profile: userProfile,
                recentPosts: userPosts.posts
            });
        } catch (error) {
            console.error('Error fetching user profile:', error);
            res.status(500).json({ error: 'Error fetching user profile' });
        }
    }
    
    static async updateProfile(req, res) {
        try {
            const userId = req.session.userId;
            const { username, email, password, currentPassword } = req.body;
            
            if (username) {
                const existingUser = await UserService.findUserByUsername(username);
                if (existingUser && existingUser.id !== userId) {
                    return res.status(400).json({ error: 'Username already taken' });
                }
            }
            
            if (email) {
                const existingEmail = await UserService.findUserByEmail(email);
                if (existingEmail && existingEmail.id !== userId) {
                    return res.status(400).json({ error: 'Email already in use' });
                }
            }
            
            if (password) {
                if (!currentPassword) {
                    return res.status(400).json({ error: 'Current password is required to set a new password' });
                }
                
                const user = await UserService.findUserById(userId);
                const passwordMatch = bcrypt.compareSync(currentPassword, user.password);
                
                if (!passwordMatch) {
                    return res.status(400).json({ error: 'Current password is incorrect' });
                }
            }
            
            const updated = await UserService.updateUserProfile(userId, {
                username,
                email,
                password
            });
            
            if (!updated) {
                return res.status(404).json({ error: 'User not found or no changes made' });
            }
            
            res.json({ message: 'Profile updated successfully' });
        } catch (error) {
            console.error('Error updating profile:', error);
            res.status(500).json({ error: 'Error updating profile' });
        }
    }
    
    static async getCurrentUser(req, res) {
        try {
            const userId = req.session.userId;
            
            if (!userId) {
                return res.status(401).json({ error: 'Not authenticated' });
            }
            
            const user = await UserService.findUserById(userId);
            
            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }
            
            res.json({ user });
        } catch (error) {
            console.error('Error fetching current user:', error);
            res.status(500).json({ error: 'Error fetching user information' });
        }
    }
}

module.exports = UserController;