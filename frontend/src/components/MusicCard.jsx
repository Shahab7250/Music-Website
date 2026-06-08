import { useState, useRef, useEffect } from "react";
import usePlayerStore from "../store/playerStore";
import api from "../api/axios";

export default function MusicCard({ song, allSongs = [] }) {
    const { playSong, currentSong, isPlaying } = usePlayerStore();
    const [liked, setLiked] = useState(false);
    const [showMenu, setShowMenu] = useState(false);
    const [playlists, setPlaylists] = useState([]);
    const [addedMsg, setAddedMsg] = useState("");
    const menuRef = useRef(null);

    const songId = song._id || song.id;
    const isLocal = song.source !== "jamendo";
    const isActive = (currentSong?._id || currentSong?.id) === songId && isPlaying;

    useEffect(() => {
        if (!showMenu) return;
        api.get("/playlist").then((r) => setPlaylists(r.data.playlists || [])).catch(() => {});
    }, [showMenu]);

    useEffect(() => {
        const close = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) setShowMenu(false);
        };
        document.addEventListener("mousedown", close);
        return () => document.removeEventListener("mousedown", close);
    }, []);

    const handlePlay = () => {
        playSong(song, allSongs);
        if (isLocal) api.post(`/music/${songId}/play`).catch(() => {});
    };

    const handleLike = async (e) => {
        e.stopPropagation();
        if (!isLocal) return;
        try {
            await api.post(`/music/${songId}/like`);
            setLiked((v) => !v);
        } catch {}
    };

    const handleAddToPlaylist = async (playlistId) => {
        try {
            await api.post(`/playlist/${playlistId}/add/${songId}`);
            setAddedMsg("Added!");
            setTimeout(() => { setAddedMsg(""); setShowMenu(false); }, 1000);
        } catch {
            setAddedMsg("Already added");
            setTimeout(() => setAddedMsg(""), 1500);
        }
    };

    const artistName =
        song.artistName ||
        (typeof song.artist === "object" ? song.artist?.username : song.artist) ||
        "Unknown Artist";

    return (
        <div className={`group flex flex-col gap-3 bg-gray-900 hover:bg-gray-800 rounded-xl p-3 cursor-pointer transition-all duration-200 ${isActive ? "ring-2 ring-green-500" : ""}`}>
            {/* Cover art */}
            <div className="relative aspect-square rounded-lg overflow-hidden bg-gray-800 shadow-lg" onClick={handlePlay}>
                <img
                    src={song.coverImage || "https://placehold.co/300x300/1a1a2e/4a4a6a?text=♪"}
                    alt={song.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-end justify-end p-2">
                    <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center shadow-xl transition-all duration-200 translate-y-2 group-hover:translate-y-0 ${
                            isActive ? "bg-green-400" : "bg-green-500 hover:bg-green-400 hover:scale-105"
                        }`}
                    >
                        <span className="text-black text-sm font-bold pl-0.5">
                            {isActive ? "⏸" : "▶"}
                        </span>
                    </div>
                </div>

                {/* Source badge */}
                <span className={`absolute top-2 left-2 text-xs px-2 py-0.5 rounded-full font-semibold backdrop-blur-sm ${
                    isLocal ? "bg-green-500/80 text-black" : "bg-blue-500/80 text-white"
                }`}>
                    {isLocal ? "Artist" : "Free"}
                </span>
            </div>

            {/* Info */}
            <div className="flex items-start justify-between gap-1 min-w-0">
                <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm text-white truncate leading-tight">{song.title}</p>
                    <p className="text-xs text-gray-400 truncate mt-0.5">{artistName}</p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 shrink-0 mt-0.5">
                    {isLocal && (
                        <button
                            onClick={handleLike}
                            className={`text-xs transition hover:scale-110 ${liked ? "text-red-400" : "text-gray-600 hover:text-red-400"}`}
                        >
                            ♥
                        </button>
                    )}

                    {/* Playlist menu */}
                    <div className="relative" ref={menuRef}>
                        <button
                            onClick={(e) => { e.stopPropagation(); setShowMenu((v) => !v); }}
                            className="text-gray-600 hover:text-white text-sm transition px-0.5 leading-none"
                            title="Add to playlist"
                        >
                            ···
                        </button>
                        {showMenu && (
                            <div className="absolute bottom-7 right-0 bg-gray-900 border border-gray-700 rounded-xl shadow-2xl z-50 min-w-40 py-1.5 overflow-hidden">
                                <p className="text-xs text-gray-500 px-3 pt-1 pb-2 border-b border-gray-800 font-medium">
                                    Add to playlist
                                </p>
                                {addedMsg ? (
                                    <p className={`text-xs px-3 py-2 ${addedMsg === "Added!" ? "text-green-400" : "text-yellow-400"}`}>
                                        {addedMsg}
                                    </p>
                                ) : playlists.length === 0 ? (
                                    <p className="text-xs text-gray-500 px-3 py-2">No playlists yet</p>
                                ) : (
                                    playlists.map((pl) => (
                                        <button
                                            key={pl._id}
                                            onClick={(e) => { e.stopPropagation(); handleAddToPlaylist(pl._id); }}
                                            className="w-full text-left text-sm text-gray-300 hover:text-white hover:bg-gray-800 px-3 py-2 transition truncate"
                                        >
                                            {pl.name}
                                        </button>
                                    ))
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Play count */}
            <p className="text-xs text-gray-600 -mt-1">▶ {song.playCount || 0} plays</p>
        </div>
    );
}
