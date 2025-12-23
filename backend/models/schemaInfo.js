const mongoose = require("mongoose");
const SchemaInfo = new mongoose.Schema({
    version: String,
    load_date_time: {
        type: Date, 
        default: Date.now
    }
});
module.exports = mongoose.models.SchemaInfo || mongoose.model("SchemaInfo", SchemaInfo);
