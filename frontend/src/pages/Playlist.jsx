import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import usePlayerStore from "../store/playerStore";

export default function Playlist() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { playSong, currentSong, isPlaying } = usePlayerStore();
    const [playlist, setPlaylist] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        api.get(`/playlist/${id}`)
            .then((r) => setPlaylist(r.data.playlist))
            .catch(() => setError("Playlist not found or access denied"))
            .finally(() => setLoading(false));
    }, [id]);

    const handleDelete = async () => {
        if (!confirm("Delete this playlist?")) return;
        await api.delete(`/playlist/${id}`);
        navigate("/");
    };

    const handleRemove = async (musicId) => {
        await api.delete(`/playlist/${id}/remove/${musicId}`);
        setPlaylist((prev) => ({
            ...prev,
            musics: prev.musics.filter((m) => (m._id || m.id) !== musicId),
        }));
    };

    const playAll = () => {
        if (playlist?.musics?.length) playSong(playlist.musics[0], playlist.musics);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center h-full">
                <p className="text-gray-400">{error}</p>
            </div>
        );
    }

    const songs = playlist?.musics || [];

    return (
        <div className="flex flex-col gap-6 pb-8">
            {/* Header */}
            <div className="relative px-6 pt-8 pb-6 overflow-hidden">
                <div className="absolute inset-0 bg-linear-to-b from-green-900/40 to-transparent pointer-events-none" />
                <div className="relative flex items-end gap-6">
                    <div className="w-40 h-40 rounded-2xl bg-linear-to-br from-green-700 to-blue-800 flex items-center justify-center text-6xl shadow-2xl shrink-0">
                        🎵
                    </div>
                    <div className="pb-1">
                        <p className="text-xs text-gray-400 uppercase tracking-widest mb-2">Playlist</p>
                        <h1 className="text-4xl font-bold text-white mb-1">{playlist.name}</h1>
                        <p className="text-gray-400 text-sm">
                            {songs.length} song{songs.length !== 1 ? "s" : ""}
                            <span className="mx-2">·</span>
                            <span className={playlist.isPublic ? "text-green-400" : "text-gray-500"}>
                                {playlist.isPublic ? "Public" : "Private"}
                            </span>
                        </p>
                        <div className="flex items-center gap-3 mt-4">
                            <button
                                onClick={playAll}
                                disabled={songs.length === 0}
                                className="flex items-center gap-2 bg-green-500 hover:bg-green-400 text-black font-bold px-6 py-2.5 rounded-full transition disabled:opacity-40 hover:scale-105"
                            >
                                ▶ Play All
                            </button>
                            <button
                                onClick={handleDelete}
                                className="text-sm text-gray-500 hover:text-red-400 transition border border-gray-700 hover:border-red-500 px-4 py-2 rounded-full"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Song list */}
            <div className="px-6">
                {songs.length === 0 ? (
                    <div className="bg-gray-900 rounded-2xl p-10 text-center">
                        <p className="text-gray-400 mb-1">This playlist is empty</p>
                        <p className="text-gray-600 text-sm">Add songs from the Home page using the ··· button on any card</p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-1">
                        {/* Header row */}
                        <div className="grid grid-cols-[2rem_1fr_auto] gap-4 px-4 py-2 text-xs text-gray-500 uppercase tracking-wider border-b border-gray-800 mb-1">
                            <span>#</span>
                            <span>Title</span>
                            <span>Actions</span>
                        </div>

                        {songs.map((song, i) => {
                            const songId = song._id || song.id;
                            const active = (currentSong?._id || currentSong?.id) === songId && isPlaying;
                            const artistName = song.artistName || song.artist?.username || "Unknown";

                            return (
                                <div
                                    key={songId}
                                    className={`grid grid-cols-[2rem_1fr_auto] gap-4 items-center px-4 py-3 rounded-lg group transition ${
                                        active ? "bg-green-500/10" : "hover:bg-gray-800/60"
                                    }`}
                                >
                                    <span className={`text-sm w-5 text-center ${active ? "text-green-400" : "text-gray-500"}`}>
                                        {active ? "▶" : <span className="group-hover:hidden">{i + 1}</span>}
                                        {!active && (
                                            <button
                                                onClick={() => playSong(song, songs)}
                                                className="hidden group-hover:block text-white"
                                            >
                                                ▶
                                            </button>
                                        )}
                                    </span>

                                    <div className="flex items-center gap-3 min-w-0">
                                        <img
                                            src={song.coverImage || "https://placehold.co/40x40/1a1a2e/4a4a6a?text=♪"}
                                            className="w-10 h-10 rounded-lg object-cover shrink-0"
                                            alt={song.title}
                                        />
                                        <div className="min-w-0">
                                            <p className={`text-sm font-medium truncate ${active ? "text-green-400" : "text-white"}`}>
                                                {song.title}
                                            </p>
                                            <p className="text-xs text-gray-500 truncate">{artistName}</p>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => handleRemove(songId)}
                                        className="text-xs text-gray-600 hover:text-red-400 transition opacity-0 group-hover:opacity-100 px-2 py-1 rounded border border-transparent hover:border-red-500/30"
                                    >
                                        Remove
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
