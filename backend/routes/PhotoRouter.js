const express = require("express");
const User = require("../models/userModel");
const Photo = require("../models/photoModel");
const Feedback = require("../models/feedbackModel");
const { default: mongoose } = require("mongoose");
const {verifyToken} = require("../middleware/auth");
const router = express.Router();
const multer = require("multer");
const fs = require("fs");
const path = require("path");

// thêm ảnh mới trong trang cá nhân
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "./images"), 
  filename: (req, file, cb) => cb(null, "U" + Date.now() + "_" + file.originalname)
});
const upload = multer({ storage });

router.post("/new", verifyToken, upload.single("photo"), async (req, res) => {
  if (!req.file) return res.status(400).send("No file uploaded");

  try {
    const newPhoto = new Photo({
      file_name: req.file.filename,
      date_time: new Date(),
      user_id: req.user._id, 
      comment: []
    });
    await newPhoto.save();
    res.status(200).send("Photo uploaded successfully");
  } catch (err) {
    res.status(500).send(err);
  }
});
// lấy ảnh và comment
router.get("/:id", async (req, res) => {
    try {
        const userId = req.params.id;
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({error: "Invalid user ID format"});
        }
        const photos = await Photo.find({user_id: userId}).lean();
        const photoWithComments = await Promise.all(photos.map(async (photo) => {
            const comment = await Feedback.find({photo_id: photo._id.toString()})
            .populate("user_id", "first_name last_name")
            .sort({date_time: -1});
            return {...photo, comment, comment_count: comment.length, likes: photo.likes || []};
        }));
        res.json(photoWithComments);
    } catch (error) {
        console.error("Error fetching user ID");
        res.status(500).json({error: "Error fetching user ID"});
    }
});

router.delete("/:id", verifyToken, async (req, res) => {
  const photoId = req.params.id;
  try {
    const photo = await Photo.findById(photoId);
    if (!photo) return res.status(404).json("Photo not found");
    const file_name = photo.file_name;
    if (photo.user_id.toString() !== req.user._id.toString()) return res.status(403).json("Unauthorized: Can only delete your own post");
    const path_name = path.join(__dirname, '../images', file_name);
    if (fs.existsSync(path_name)) {
      fs.unlink(path_name, (err) => {
        if (err) console.error("Disk delete error:", err);
      });
    }
    const deletedFeedbacks = await Feedback.deleteMany({photo_id: photoId});
    const deletedPhotos = await Photo.deleteOne({_id: photoId});
    return res.status(200).json({
      message: "Post deleted successfully",
      FeedbacksDeleted: deletedFeedbacks.deletedCount,
      PhotoDeleted: deletedPhotos.deletedCount
    });
  } catch (err) {
    console.error("Error fetching ID:", err);
    return res.status(400).json("Delete post failed");
  }
});
router.post("/:id/like", verifyToken, async (req, res) => {
  try {
    const photoId = req.params.id;
    const userId = req.user._id;
    const photo = await Photo.findById(photoId);
    const isLiked = photo.likes.includes(userId);
    const update = isLiked? {$pull: {likes: userId}}: {$addToSet: {likes: userId}};
    const updatedPhoto = await Photo.findByIdAndUpdate(photoId, update, {new: true});
    return res.status(200).json(updatedPhoto)
  } catch (err) {
    console.error("Error in like:", err);
    return res.json({message: "Like error"});
  }
});
module.exports = router;
