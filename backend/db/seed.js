const mongoose = require("mongoose");
const models = require("../modelData/models");

const User = require("../models/userModel");
const Photo = require("../models/photoModel");
const Feedback = require("../models/feedbackModel");
const SchemaInfo = require("../models/schemaInfo");

const versionString = "1.2";

async function seedDatabase() {
    try {
        const existingSchema = await SchemaInfo.findOne({ version: versionString });
        if (existingSchema) {
            console.log(`\n✓ Database already seeded (version ${versionString})`);
            console.log(`  Last loaded: ${existingSchema.load_date_time}`);
            return;
        }

        console.log("\n=== Starting database seeding ===");
        console.log("\nClearing existing data...");
        const deletedUsers = await User.deleteMany({});
        const deletedPhotos = await Photo.deleteMany({});
        const deletedFeedbacks = await Feedback.deleteMany({});
        const deletedSchema = await SchemaInfo.deleteMany({});
        console.log(
            `Deleted: ${deletedUsers.deletedCount} users, ${deletedPhotos.deletedCount} photos, ${deletedFeedbacks.deletedCount} feedbacks, ${deletedSchema.deletedCount} schema info`
        );

        console.log("\nLoading users...");
        const userModels = models.userListModel();
        const mapFakeId2RealId = {};

        for (const user of userModels) {
            const userObj = new User({
                first_name: user.first_name,
                last_name: user.last_name,
                location: user.location,
                description: user.description,
                occupation: user.occupation,
            });
            await userObj.save();
            mapFakeId2RealId[user._id] = userObj._id;
            user.objectID = userObj._id;
            console.log(
                "Added user:",
                user.first_name + " " + user.last_name,
                "with ID",
                userObj._id.toString()
            );
        }
        console.log(
          `\nSuccessfully loaded ${Object.keys(mapFakeId2RealId).length} users`
        );

        console.log("\nLoading photos and feedbacks...");
        const photoModels = [];
        const userIDs = Object.keys(mapFakeId2RealId);
        for (const fakeUserId of userIDs) {
            const userPhotos = models.photoOfUserModel(fakeUserId);
            photoModels.push(...userPhotos);
        }
        let photoCount = 0;
        let feedbackCount = 0;
        
        for (const photo of photoModels) {
            const realUserId = mapFakeId2RealId[photo.user_id];
            if (!realUserId) {
                console.error(
                    `✗ Warning: Could not find real user ID for photo ${photo.file_name}`
                );
                continue;
            }

            const photoObj = await Photo.create({
                file_name: photo.file_name,
                date_time: photo.date_time,
                user_id: realUserId,
            });
            photo.objectID = photoObj._id;
            photoCount++;
            
            await photoObj.save();
            console.log(
                `✓ Added photo: ${photo.file_name}`
            );
        }
        console.log("\nLoading feedbacks from independent comments array...");
        const commentModels = models.commentsListModel(); 

        for (const comment of commentModels) {
            const realUserId = mapFakeId2RealId[comment.user._id]; 
            const realPhotoId = photoModels.find(p => p._id === comment.photo_id)?.objectID; 
        
            if (realUserId && realPhotoId) {
                await Feedback.create({
                    photo_id: realPhotoId,       
                    user_id: realUserId,         
                    title: "Comment by " + comment.user.first_name,
                    comment: comment.comment,    
                    date_time: new Date(comment.date_time)
                });
                feedbackCount++;
            }
        }
        console.log(`\nSuccessfully loaded ${photoCount} photos and ${feedbackCount} feedbacks`);
        
        // Lưu thông tin version
        await SchemaInfo.create({
            version: versionString,
            load_date_time: new Date()
        });
        
        console.log("\n✓ Database seeding completed successfully!");
        
    } catch (error) {
        console.error("\n✗ Error during seeding:", error);
        throw error;
    }
}

module.exports = seedDatabase;