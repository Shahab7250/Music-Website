const axios = require("axios");

const BASE = "https://api.jamendo.com/v3.0";
const CLIENT_ID = process.env.JAMENDO_CLIENT_ID;

async function searchTracks({ search = "", genre = "", limit = 20, offset = 0 } = {}) {
    const params = {
        client_id: CLIENT_ID,
        format: "json",
        limit,
        offset,
        audioformat: "mp31",
        include: "musicinfo",
        imagesize: 300,
    };
    if (search) params.search = search;
    if (genre) params.tags = genre;

    const { data } = await axios.get(`${BASE}/tracks/`, { params });
    return data;
}

async function getTrackById(trackId) {
    const { data } = await axios.get(`${BASE}/tracks/`, {
        params: {
            client_id: CLIENT_ID,
            format: "json",
            id: trackId,
            audioformat: "mp31",
        },
    });
    return data.results[0] || null;
}

async function getGenres() {
    const { data } = await axios.get(`${BASE}/tracks/tags/music/`, {
        params: { client_id: CLIENT_ID, format: "json", limit: 50 },
    });
    return data.results || [];
}

module.exports = { searchTracks, getTrackById, getGenres };
