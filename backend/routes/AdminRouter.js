const express = require("express");
const jwt = require("jsonwebtoken");
const secretKey = process.env.JWT_SECRET;
const mongoose = require("mongoose");
const {verifyToken, isAdmin} = require("../middleware/auth");
const User = require("../models/userModel");
const Photo = require("../models/photoModel");
const Feedback = require("../models/feedbackModel");
const router = express.Router();


module.exports = router;