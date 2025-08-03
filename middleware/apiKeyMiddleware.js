const ApiKeyService = require('../services/keyService');

const apikeyMiddleware = async (req, res, next) => {
    const apiKey = req.header('X-API-Key') || req.query.apiKey;
    const userId = req.session.userId; 

    if (!apiKey) {
        return res.status(401).json({ error: 'API Key is required to access this resource' });
    }

    if (!userId) {
        return res.status(401).json({ error: 'User is not logged in' });
    }

    try {
        const result = await ApiKeyService.validateKey(apiKey, userId);
        if (!result.valid) {
            return res.status(403).json({ error: result.error });
        }

        next();
    } catch (error) {
        console.error('Error validating API key:', error);
        res.status(500).json({ error: 'Internal server error while validating API key' });
    }
};

module.exports = apikeyMiddleware;
