const sessionMiddleware = (req, res, next) => {
    if (!req.session.userId) {
        return res.status(401).json({ error: 'Unauthorized. Please login.' });
    }
    next();
};

module.exports = sessionMiddleware;
