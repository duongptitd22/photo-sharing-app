const jwt = require("jsonwebtoken");
const secretKey = process.env.JWT_SECRET;

const verifyToken = (req, res, next) => {
    const token = req.headers['authorization'];
    if (typeof token !== "undefined" && token) {
        const tokenValue = token.split(' ')[1];
        if (!tokenValue) {
            return res.status(401).json({message: "Unauthorized - Invalid token format"});
        }
        jwt.verify(tokenValue, secretKey, (err, decoded) => {
            if (err) {
                console.error("Token verification error:", err);
                return res.status(403).json({message: "Invalid token"});
            } else {
                req.user = decoded.user;
                next();
            }
        })
    } else {
        return res.status(401).json({message: "Unauthorized - No token provided"});
    }
};
module.exports = {verifyToken, secretKey};