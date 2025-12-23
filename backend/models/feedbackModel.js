const mongoose = require("mongoose");
const FeedbackSchema = new mongoose.Schema({
    photo_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Photo",
        required: [true, "Photo ID is required"]
    },
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "User ID is required"]
    },
    title: {
        type: String, required: [true, "Title is required"]
    },
    comment: {
        type: String, required: [true, "Comment is required"]
    },
    date_time: {
        type: Date,
        default: Date.now
    }
});
module.exports = mongoose.models.Feedback || mongoose.model("Feedback", FeedbackSchema);