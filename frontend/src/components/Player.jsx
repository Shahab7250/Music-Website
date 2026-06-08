import { useEffect, useState } from "react";
import usePlayerStore from "../store/playerStore";

function formatTime(secs) {
    if (!secs || isNaN(secs)) return "0:00";
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function Player() {
    const { currentSong, isPlaying, duration, togglePlay, seekTo, getSeek, nextSong, prevSong, volume, setVolume } =
        usePlayerStore();
    const [seek, setSeek] = useState(0);

    useEffect(() => {
        if (!isPlaying) return;
        const id = setInterval(() => setSeek(getSeek()), 500);
        return () => clearInterval(id);
    }, [isPlaying, getSeek]);

    if (!currentSong) return null;

    const artistName =
        currentSong.artistName ||
        (typeof currentSong.artist === "object" ? currentSong.artist?.username : currentSong.artist) ||
        "Unknown Artist";

    const progress = duration > 0 ? (seek / duration) * 100 : 0;

    const handleSeek = (e) => {
        const pct = e.nativeEvent.offsetX / e.currentTarget.clientWidth;
        const newSeek = pct * duration;
        seekTo(newSeek);
        setSeek(newSeek);
    };

    const vol = volume ?? 1;

    return (
        <div className="fixed bottom-0 w-full bg-gray-950/95 backdrop-blur-md border-t border-white/5 px-4 py-3 z-50">
            <div className="max-w-7xl mx-auto flex items-center gap-4">

                {/* Left: cover + info */}
                <div className="flex items-center gap-3 w-56 shrink-0 min-w-0">
                    <img
                        src={currentSong.coverImage || "https://placehold.co/56x56/1a1a2e/4a4a6a?text=♪"}
                        alt={currentSong.title}
                        className="w-14 h-14 rounded-lg object-cover shadow-lg shrink-0"
                    />
                    <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate leading-tight">{currentSong.title}</p>
                        <p className="text-xs text-gray-400 truncate mt-0.5">{artistName}</p>
                        <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full font-medium ${
                            currentSong.source === "jamendo"
                                ? "bg-blue-500/20 text-blue-400"
                                : "bg-green-500/20 text-green-400"
                        }`}>
                            {currentSong.source === "jamendo" ? "Free" : "Artist"}
                        </span>
                    </div>
                </div>

                {/* Center: controls + progress */}
                <div className="flex-1 flex flex-col items-center gap-2 min-w-0">
                    <div className="flex items-center gap-5">
                        <button
                            onClick={prevSong}
                            className="text-gray-400 hover:text-white transition hover:scale-110 text-xl"
                            title="Previous"
                        >
                            ⏮
                        </button>
                        <button
                            onClick={togglePlay}
                            className="w-11 h-11 bg-white rounded-full flex items-center justify-center text-black hover:scale-105 transition shadow-lg"
                        >
                            <span className="text-base font-bold pl-0.5">{isPlaying ? "⏸" : "▶"}</span>
                        </button>
                        <button
                            onClick={nextSong}
                            className="text-gray-400 hover:text-white transition hover:scale-110 text-xl"
                            title="Next"
                        >
                            ⏭
                        </button>
                    </div>

                    {/* Progress bar */}
                    <div className="flex items-center gap-2 w-full max-w-xl">
                        <span className="text-xs text-gray-500 w-9 text-right tabular-nums">{formatTime(seek)}</span>
                        <div
                            className="flex-1 h-1 bg-gray-700 rounded-full cursor-pointer group relative"
                            onClick={handleSeek}
                        >
                            <div
                                className="h-full bg-green-500 group-hover:bg-green-400 rounded-full relative transition-colors"
                                style={{ width: `${progress}%` }}
                            >
                                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow opacity-0 group-hover:opacity-100 transition" />
                            </div>
                        </div>
                        <span className="text-xs text-gray-500 w-9 tabular-nums">{formatTime(duration)}</span>
                    </div>
                </div>

                {/* Right: volume */}
                <div className="flex items-center gap-2 w-36 shrink-0 justify-end">
                    <span className="text-gray-500 text-sm select-none">
                        {vol === 0 ? "🔇" : vol < 0.5 ? "🔉" : "🔊"}
                    </span>
                    <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.02"
                        value={vol}
                        onChange={(e) => setVolume(parseFloat(e.target.value))}
                        className="w-20 h-1 accent-green-500 cursor-pointer"
                    />
                </div>
            </div>
        </div>
    );
}
