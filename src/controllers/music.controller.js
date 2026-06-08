const musicModel = require("../models/music.model");
const albumModel = require("../models/album.model");
const userModel = require("../models/user.model");
const { uploadFile, uploadImage } = require("../services/storage.service");
const asyncHandler = require("../utils/asyncHandler");

const createMusic = asyncHandler(async (req, res) => {
    const { title, artistName } = req.body;
    const musicFile = req.files?.music?.[0];
    const coverFile = req.files?.cover?.[0];

    if (!musicFile) {
        return res.status(400).json({ message: "Music file is required" });
    }

    const [audioResult, coverResult] = await Promise.all([
        uploadFile(musicFile.buffer.toString("base64")),
        coverFile ? uploadImage(coverFile.buffer.toString("base64")) : Promise.resolve(null),
    ]);

    const music = await musicModel.create({
        uri: audioResult.url,
        title,
        artistName: artistName || "",
        coverImage: coverResult?.url || "",
        artist: req.user.id,
    });

    res.status(201).json({
        message: "Music created successfully",
        music: { id: music._id, uri: music.uri, title: music.title, artistName: music.artistName, coverImage: music.coverImage, artist: music.artist }
    });
});

const createAlbum = asyncHandler(async (req, res) => {
    const { title, musics } = req.body;

    const validMusics = await musicModel.find({ _id: { $in: musics }, artist: req.user.id });
    if (validMusics.length !== musics.length) {
        return res.status(400).json({ message: "Some music IDs are invalid or don't belong to you" });
    }

    const album = await albumModel.create({
        title,
        artist: req.user.id,
        musics,
    });

    res.status(201).json({
        message: "Album created successfully",
        album: { id: album._id, title: album.title, artist: album.artist, musics: album.musics }
    });
});

const getAllMusics = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);
    const skip = (page - 1) * limit;
    const search = req.query.search || "";
    const sortBy = ["playCount", "createdAt"].includes(req.query.sortBy) ? req.query.sortBy : "createdAt";
    const order = req.query.order === "asc" ? 1 : -1;

    let query = {};
    if (search) {
        const matchingArtists = await userModel.find(
            { username: { $regex: search, $options: "i" } },
            "_id"
        );
        const artistIds = matchingArtists.map(a => a._id);
        query = {
            $or: [
                { title: { $regex: search, $options: "i" } },
                { artistName: { $regex: search, $options: "i" } },
                { artist: { $in: artistIds } },
            ],
        };
    }

    const [musics, total] = await Promise.all([
        musicModel.find(query).sort({ [sortBy]: order }).skip(skip).limit(limit).populate("artist", "username email"),
        musicModel.countDocuments(query),
    ]);

    res.status(200).json({
        message: "Musics fetched successfully",
        total,
        page,
        totalPages: Math.ceil(total / limit),
        musics,
    });
});

const getAllAlbums = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const search = req.query.search || "";

    const query = search ? { title: { $regex: search, $options: "i" } } : {};

    const [albums, total] = await Promise.all([
        albumModel.find(query).skip(skip).limit(limit).select("title artist").populate("artist", "username email"),
        albumModel.countDocuments(query),
    ]);

    res.status(200).json({
        message: "Albums fetched successfully",
        total,
        page,
        totalPages: Math.ceil(total / limit),
        albums,
    });
});

const getAlbumById = asyncHandler(async (req, res) => {
    const album = await albumModel
        .findById(req.params.albumId)
        .populate("artist", "username email")
        .populate("musics");

    if (!album) {
        return res.status(404).json({ message: "Album not found" });
    }

    res.status(200).json({ message: "Album fetched successfully", album });
});

const likeMusic = asyncHandler(async (req, res) => {
    const music = await musicModel.findById(req.params.musicId);

    if (!music) {
        return res.status(404).json({ message: "Music not found" });
    }

    const alreadyLiked = music.likes.includes(req.user.id);

    if (alreadyLiked) {
        await musicModel.findByIdAndUpdate(req.params.musicId, { $pull: { likes: req.user.id } });
        return res.status(200).json({ message: "Music unliked" });
    }

    await musicModel.findByIdAndUpdate(req.params.musicId, { $push: { likes: req.user.id } });
    res.status(200).json({ message: "Music liked" });
});

const getMyUploads = asyncHandler(async (req, res) => {
    const musics = await musicModel.find({ artist: req.user.id }).populate("artist", "username");
    res.status(200).json({ message: "Your uploads", musics });
});

const playMusic = asyncHandler(async (req, res) => {
    const music = await musicModel.findByIdAndUpdate(
        req.params.musicId,
        { $inc: { playCount: 1 } },
        { new: true }
    ).populate("artist", "username");

    if (!music) {
        return res.status(404).json({ message: "Music not found" });
    }

    res.status(200).json({
        message: "Now playing",
        music: { id: music._id, title: music.title, uri: music.uri, artist: music.artist, playCount: music.playCount },
    });
});

module.exports = { createMusic, createAlbum, getAllMusics, getAllAlbums, getAlbumById, likeMusic, getMyUploads, playMusic };
