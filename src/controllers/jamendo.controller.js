const { searchTracks, getTrackById, getGenres } = require("../services/jamendo.service");
const asyncHandler = require("../utils/asyncHandler");

function normalize(track) {
    return {
        id: track.id,
        title: track.name,
        artist: { username: track.artist_name, id: track.artist_id },
        album: track.album_name,
        coverImage: track.image || null,
        uri: track.audio,
        duration: track.duration,
        source: "jamendo",
        likes: [],
        playCount: 0,
    };
}

const getTracks = asyncHandler(async (req, res) => {
    const { search = "", genre = "", limit = 20, page = 1 } = req.query;
    const safeLimit = Math.min(parseInt(limit) || 20, 50);
    const offset = (parseInt(page) - 1) * safeLimit;

    const data = await searchTracks({ search, genre, limit: safeLimit, offset });

    res.status(200).json({
        message: "Tracks fetched",
        total: parseInt(data.headers.results_fullcount),
        page: parseInt(page),
        tracks: (data.results || []).map(normalize),
    });
});

const getTrack = asyncHandler(async (req, res) => {
    const track = await getTrackById(req.params.trackId);
    if (!track) return res.status(404).json({ message: "Track not found" });
    res.status(200).json({ track: normalize(track) });
});

const listGenres = asyncHandler(async (req, res) => {
    const genres = await getGenres();
    res.status(200).json({ genres });
});

module.exports = { getTracks, getTrack, listGenres };
