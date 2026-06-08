const mongoose = require("mongoose");

const playlistSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true,
    },
    musics: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "music",
    }],
    isPublic: {
        type: Boolean,
        default: false,
    },
}, { timestamps: true });

playlistSchema.index({ user: 1 });

const playlistModel = mongoose.model("playlist", playlistSchema);

module.exports = playlistModel;
