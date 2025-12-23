const mongoose = require("mongoose");
require("dotenv").config();

async function dbConnect() {
    try{
        await mongoose.connect(process.env.DB_URL);
        console.log("Connected to Mongo Atlas");
    } catch (error) {
        console.error("Database connection failed", error);
    }
}
module.exports = dbConnect;