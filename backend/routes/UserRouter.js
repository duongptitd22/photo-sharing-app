const express = require("express");
const jwt = require("jsonwebtoken");
const secretKey = process.env.JWT_SECRET;
const mongoose = require("mongoose");
const {verifyToken} = require("../middleware/auth");
const User = require("../models/userModel");
const Photo = require("../models/photoModel");
const Feedback = require("../models/feedbackModel");
const router = express.Router();

router.get("/list", async (req, res) => {
    try {
        console.log("Fetching user list...");
        const [photoCount, feedbackCount, users] = await Promise.all([
            Photo.aggregate([{ $group: {_id: "$user_id", photo_count: {$sum: 1}}}]),
            Feedback.aggregate([{ $group: { _id: "$user_id", feedback_count: {$sum: 1}}}]),
            User.find({}).select("_id first_name last_name")
        ]);
        if (users.length === 0) {
            console.log("No user found in database");
            return res.json([]);
        }
        const photoCountMap = new Map();
        photoCount.forEach(item => {
            photoCountMap.set(item._id.toString(), item.photo_count);
        });
        const feedbackCountMap = new Map();
        feedbackCount.forEach(item => {
            feedbackCountMap.set(item._id.toString(), item.feedback_count);
        });
        const usersWithCounts = users.map(user => ({
            _id: user._id.toString(),
            first_name: user.first_name,
            last_name: user.last_name,
            photo_count: photoCountMap.get(user._id.toString()) || 0,
            feedback_count: feedbackCountMap.get(user._id.toString()) || 0
        }));
        return res.json(usersWithCounts);
    } catch (error) {
        console.error("Error getting user list");
        return res.status(400).json({message: "Error fetching user list"});
    }
});
router.post("/login", async (req, res) => {
    const {username, password} = req.body;
    console.log(`Trying with ${username} and ${password}...`)
    try {
        const user = await User.findOne({login_name: username});
        if (!user) {
            return res.status(400).json({message: "Invalid username"});
        }
        if (password !== user.password) {
            return res.status(400).json({message: "Invalid password"});
        }
        const token = jwt.sign({
            user: {
                _id: user._id,
                first_name: user.first_name,
                last_name: user.last_name
            }
        }, secretKey, {expiresIn: "1h"});
        return res.status(200).json({
            message: "Login successfully",
            token: token,
            user: {
                _id: user._id,
                first_name: user.first_name,
                last_name: user.last_name,
                login_name: user.login_name
            }
        });
    } catch (error) {
        console.error("Login error:", error);
        return res.status(500).json({message: "Internal server error"});
    }
});
router.post("/register", async (req, res) => {
    const user = new User(req.body);
    try {
        await user.save();
        console.log("User added");
        return res.status(200).json({message: "Registered successfully"});
    } catch (error) {
        console.error("Register failed:", error);
        return res.status(500).json({error: "Internal server error"});
    }
});
router.get("/:id", verifyToken, async (req, res) => {
    try {
        const userId = req.params.id;
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            res.status(400).json({error: "Invalid user ID format"});
        }
        const user = await User.findById(userId).select(
            "_id first_name last_name location description occupation"
        );
        if (!user) {
           return  res.status(404).json({error: "User not found"});
        }
        return res.json(user);
    } catch (error) {
        console.error("Error fetching user:", error);
        return res.status(400).json({error: "Invalid user ID"});
    }
});

module.exports = router;