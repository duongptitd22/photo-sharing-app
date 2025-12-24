const mongoose = require("mongoose");
const PhotoSchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "User id is required"]
    },
    file_name: {
        type: String
    },
    date_time: {
        type: Date,
        default: Date.now
    },
    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: []
    }]
});
module.exports = mongoose.models.Photo || mongoose.model("Photo", PhotoSchema);