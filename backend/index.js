const express = require("express");
const app = express();
const cors = require("cors");
const dbConnect = require("./db/dbConnect");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");
const FeedbackRouter = require("./routes/FeedbackRouter");
const seedDatabase = require("./db/seed");
require("dotenv").config();
const PORT = process.env.PORT;
(async () => {
    try {
        await dbConnect();
        await seedDatabase(); 
    } catch (error) {
        console.error("Error Load Seed or Connecting to Mongo:", error);
        process.exit(1);
    }
})();

app.use(cors());
app.use(express.json());
app.use("/api/user", UserRouter);
app.use("/api/photo", PhotoRouter);
app.use("/api/feedback", FeedbackRouter);
app.use("/images", express.static("images"));

app.get("/", (req, res) => {
    res.send({message: "This is the root api"});
})

app.listen(PORT, () => {
    console.log(`server listening on port ${PORT}`);
});