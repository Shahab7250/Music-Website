require("dotenv").config();
const mongoose = require("mongoose");
const musicModel = require("../src/models/music.model");

const TEST_TITLES = ["My Song", "Demo Song 1", "Demo Song 2", "test_title_2", "test_title_3"];

async function cleanup() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    const result = await musicModel.deleteMany({
        title: { $in: TEST_TITLES },
    });

    console.log(`Deleted ${result.deletedCount} test songs`);
    await mongoose.disconnect();
}

cleanup().catch((err) => {
    console.error(err);
    process.exit(1);
});
