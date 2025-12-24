const express = require("express");
const mongoose = require("mongoose");
const User = require("../models/userModel");
const Photo = require("../models/photoModel");
const Feedback = require("../models/feedbackModel");
const {verifyToken} = require("../middleware/auth");
const router = express.Router();

router.get("/:id/comments", verifyToken, async (req, res) => {
    try {
        const userId = req.params.id;
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({error: "Invalid user ID format"});
        }
        const [user, feedbacks] = await Promise.all([
            User.findById(userId),
            Feedback.find({user_id: userId})
            .populate({
                path: "photo_id",
                select: "_id user_id file_name date_time",
                populate: {
                    path: "user_id",
                    select: "_id first_name last_name"
                }
            })
            .sort({date_time: -1})
        ]);
        if (!user) {
            return res.status(404).json("User not found");
        }
        const userComments = feedbacks.map(feedback => ({
            _id: feedback._id.toString(),
            title: feedback.title,
            comment: feedback.comment,
            date_time: feedback.date_time,
            photo: {
                _id: feedback.photo_id._id.toString(),
                user_id: feedback.photo_id.user_id._id.toString(),
                file_name: feedback.photo_id.file_name,
                date_time: feedback.photo_id.date_time,
                user: {
                    _id: feedback.photo_id.user_id._id.toString(),
                    first_name: feedback.photo_id.user_id.first_name,
                    last_name: feedback.photo_id.user_id.last_name
                }
            }
        }));
        res.json(userComments);
    } catch (error) {
        console.error("Error getting user comments", error);
        res.status(400).json({error: "Error fetching user comment"});
    }
});
router.post("/:photo_id", verifyToken, async (req, res) => {
    const photo_id = req.params.photo_id;
    const { comment } = req.body;
    if (!comment || comment.trim() === "") {
        return res.status(400).json({ error: "Comment text is required" });
    }
    if (!mongoose.Types.ObjectId.isValid(photo_id)) {
        return res.status(400).json({ error: "Invalid photo ID format" });
    }

    try {
        const photo = await Photo.findById(photo_id);
        if (!photo) {
            return res.status(404).json({ error: "Photo not found" });
        }
        const newFeedback = new Feedback({
            comment: comment.trim(),
            title: `Comment by ${req.user.first_name || 'User'}`,
            date_time: new Date(),
            user_id: req.user._id, 
            photo_id: photo_id
        });

        let savedComment = await newFeedback.save();
        savedComment = await savedComment.populate("user_id", "first_name last_name");
        
        res.status(200).json(savedComment);
    } catch (err) {
        console.error("Error creating feedback:", err);
        res.status(500).json({ error: "Failed to add comment: " + err.message });
    }
});
router.patch("/:photo_id/:id", verifyToken, async (req, res) => {
    try {
        const user = req.user;
        const photoId = req.params.photo_id;
        const commentId = req.params.id;
        const existingComment = await Feedback.findById(commentId);
        const {comment} = req.body;
        if (user._id.toString() !== existingComment.user_id.toString()) {
            return res.status(403).json({message: "Request source untrust"});
        }
        if (!comment) return res.status(400).json({message: "No content in requested fix comment"});
        const updated = await Feedback.findByIdAndUpdate(commentId, {
            $set: {comment: comment}
        }, {new: true});
        res.status(200).json(updated);
    } catch (err) {
        console.error("Error in modify comment:", err);
        return res.status(404).json({message: "Internal Server Error"});
    }
});
module.exports = router;

