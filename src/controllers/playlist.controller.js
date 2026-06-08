const playlistModel = require("../models/playlist.model");
const musicModel = require("../models/music.model");
const asyncHandler = require("../utils/asyncHandler");

const createPlaylist = asyncHandler(async (req, res) => {
    const { name, isPublic = false } = req.body;

    const playlist = await playlistModel.create({
        name,
        user: req.user.id,
        isPublic,
    });

    res.status(201).json({ message: "Playlist created", playlist });
});

const getMyPlaylists = asyncHandler(async (req, res) => {
    const playlists = await playlistModel
        .find({ user: req.user.id })
        .select("name isPublic musics createdAt");

    res.status(200).json({ message: "Playlists fetched", playlists });
});

const getPlaylistById = asyncHandler(async (req, res) => {
    const playlist = await playlistModel
        .findById(req.params.playlistId)
        .populate("musics", "title uri artist playCount")
        .populate("user", "username");

    if (!playlist) {
        return res.status(404).json({ message: "Playlist not found" });
    }

    if (!playlist.isPublic && playlist.user._id.toString() !== req.user.id) {
        return res.status(403).json({ message: "Access denied" });
    }

    res.status(200).json({ message: "Playlist fetched", playlist });
});

const addToPlaylist = asyncHandler(async (req, res) => {
    const { playlistId, musicId } = req.params;

    const playlist = await playlistModel.findById(playlistId);
    if (!playlist) {
        return res.status(404).json({ message: "Playlist not found" });
    }

    if (playlist.user.toString() !== req.user.id) {
        return res.status(403).json({ message: "Access denied" });
    }

    const music = await musicModel.findById(musicId);
    if (!music) {
        return res.status(404).json({ message: "Music not found" });
    }

    if (playlist.musics.some(id => id.toString() === musicId)) {
        return res.status(400).json({ message: "Music already in playlist" });
    }

    playlist.musics.push(musicId);
    await playlist.save();

    res.status(200).json({ message: "Music added to playlist" });
});

const removeFromPlaylist = asyncHandler(async (req, res) => {
    const { playlistId, musicId } = req.params;

    const playlist = await playlistModel.findById(playlistId);
    if (!playlist) {
        return res.status(404).json({ message: "Playlist not found" });
    }

    if (playlist.user.toString() !== req.user.id) {
        return res.status(403).json({ message: "Access denied" });
    }

    await playlistModel.findByIdAndUpdate(playlistId, { $pull: { musics: musicId } });

    res.status(200).json({ message: "Music removed from playlist" });
});

const deletePlaylist = asyncHandler(async (req, res) => {
    const playlist = await playlistModel.findById(req.params.playlistId);

    if (!playlist) {
        return res.status(404).json({ message: "Playlist not found" });
    }

    if (playlist.user.toString() !== req.user.id) {
        return res.status(403).json({ message: "Access denied" });
    }

    await playlistModel.findByIdAndDelete(req.params.playlistId);

    res.status(200).json({ message: "Playlist deleted" });
});

module.exports = { createPlaylist, getMyPlaylists, getPlaylistById, addToPlaylist, removeFromPlaylist, deletePlaylist };
