const db = require('../db');
const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');
const dotenv = require('dotenv');

dotenv.config();

const algorithm = process.env.ALGORITHM;
const secretKey = Buffer.from(process.env.SECRET_KEY, 'hex');
const iv = Buffer.from(process.env.IV, 'hex');

function encrypt(text) {
    const cipher = crypto.createCipheriv(algorithm, secretKey, iv);
     
    let encrypted = cipher.update(text, 'utf8', 'base64');
    encrypted += cipher.final('base64');  
    
    // console.log('Encrypted (base64):', encrypted);
    // console.log('Encrypted length:', encrypted.length);  
    return encrypted;
}


function decrypt(encryptedText) {
    // console.log('Encrypted Text (base64):', encryptedText);
    // console.log('Encrypted Length:', encryptedText.length); 
    const decipher = crypto.createDecipheriv(algorithm, secretKey, iv);
    
    try {
        let decrypted = decipher.update(encryptedText, 'base64', 'utf8');
        decrypted += decipher.final('utf8');  

        // console.log('Decrypted:', decrypted); 
        return decrypted;
    } catch (err) {
        console.error('Decryption error:', err);
        throw new Error('Error during decryption');
    }
}


class ApiKeyService {
    static async generateApiKey(userId) {
        try {
            const apiKey = uuidv4();
            const encryptedApiKey = encrypt(apiKey);
            const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);  
    
            await db.run(
                "INSERT INTO api_keys (user_id, api_key, expires_at) VALUES (?, ?, ?)", 
                [userId, encryptedApiKey, expiresAt]
            );
    
            return apiKey;
        } catch (error) {
            console.error("Error generating API key:", error);
            throw new Error('Error generating API key');
        }
    }

    static async getApiKeys(userId) {
        try {
            const rows = await new Promise((resolve, reject) => {
                db.all(
                    "SELECT api_key FROM api_keys WHERE user_id = ?", 
                    [userId], 
                    (err, rows) => err ? reject(err) : resolve(rows)
                );
            });

            return rows.map(row => decrypt(row.api_key));
        } catch (error) {
            console.error("Error fetching API keys:", error);
            throw new Error('Error fetching API keys');
        }
    }

    static async validateKey(apiKey, userId) {
        try {
            const encryptedKey = encrypt(apiKey); 
    
            const row = await new Promise((resolve, reject) => {
                db.get(
                    'SELECT * FROM api_keys WHERE user_id = ? AND api_key = ?',
                    [userId, encryptedKey], 
                    (err, row) => err ? reject(err) : resolve(row)
                );
            });
    
            if (!row) {
                return { valid: false, error: 'API key not found or invalid' };
            }
    
            const currentTime = new Date();
            const expiresAt = new Date(row.expires_at);
    
            if (currentTime > expiresAt) {
                return { valid: false, error: 'API key has expired' };
            }
    
            await new Promise((resolve, reject) => {
                db.run(
                    `UPDATE api_keys SET last_used_at = ?, usage_count = usage_count + 1 WHERE user_id = ? AND api_key = ?`,
                    [currentTime.toISOString(), userId, encryptedKey],
                    (err) => err ? reject(err) : resolve()
                );
            });
    
            return { valid: true }; 
        } catch (error) {
            console.error('Error in API key validation:', error);
            throw new Error('Error validating API key');
        }
    }
    
    
}

module.exports = ApiKeyService;