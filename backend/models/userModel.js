const mongoose = require('mongoose');
const UserSchema = new mongoose.Schema({
    login_name: {
        type: String,  
        required: [true, "username needed"], 
        unique: true,
        default: function() {
            return this.first_name.toLowerCase() + this.last_name.toLowerCase();
        }
    },
    password: {
        type: String, require: [true, "password needed"], default: "admin"
    },
    first_name: {
        type: String, required: [true, "First_name needed"], default: "null"
    },
    last_name: {
        type: String, required: [true, "First_name needed"], default: "null"
    },
    location: {
        type: String, default: "null"
    },
    description: {
        type: String, default: "null"
    },
    occupation: {
        type: String, default: "null"
    }
});
module.exports = mongoose.models.User || mongoose.model("User", UserSchema);