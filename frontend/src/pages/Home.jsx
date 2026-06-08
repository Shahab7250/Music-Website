import { useEffect, useState } from "react";
import api from "../api/axios";
import MusicCard from "../components/MusicCard";
import useAuthStore from "../store/authStore";

const GENRES = ["rock", "pop", "jazz", "electronic", "classical", "hiphop", "folk", "ambient", "metal", "reggae"];

function SkeletonCard() {
    return (
        <div className="w-44 shrink-0 bg-gray-900 rounded-xl p-3 animate-pulse">
            <div className="w-full aspect-square bg-gray-800 rounded-lg mb-3" />
            <div className="h-4 bg-gray-800 rounded mb-2 w-4/5" />
            <div className="h-3 bg-gray-800 rounded w-3/5" />
        </div>
    );
}

function SectionRow({ title, subtitle, loading, songs, allSongs }) {
    return (
        <section>
            <div className="flex items-baseline gap-3 mb-4 px-1">
                <h2 className="text-xl font-bold text-white">{title}</h2>
                {subtitle && <span className="text-xs text-gray-500">{subtitle}</span>}
            </div>
            <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
                {loading
                    ? Array.from({ length: 7 }).map((_, i) => <SkeletonCard key={i} />)
                    : songs.length === 0
                    ? <p className="text-gray-500 text-sm px-1 py-4">No songs found. Try a different search.</p>
                    : songs.map((song) => (
                        <div key={song._id || song.id} className="w-44 shrink-0">
                            <MusicCard song={song} allSongs={allSongs} />
                        </div>
                    ))
                }
            </div>
        </section>
    );
}

function greeting() {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
}

export default function Home() {
    const { user } = useAuthStore();
    const [localSongs, setLocalSongs] = useState([]);
    const [jamendoSongs, setJamendoSongs] = useState([]);
    const [search, setSearch] = useState("");
    const [genre, setGenre] = useState("");
    const [sortBy, setSortBy] = useState("createdAt");
    const [localLoading, setLocalLoading] = useState(true);
    const [jamendoLoading, setJamendoLoading] = useState(true);

    // Local DB — usually < 100ms, loads immediately
    useEffect(() => {
        const delay = search ? 350 : 0;
        const t = setTimeout(() => {
            setLocalLoading(true);
            api.get(`/music?search=${search}&sortBy=${sortBy}&order=desc&limit=20`)
                .then((r) => setLocalSongs(r.data.musics || []))
                .catch(() => {})
                .finally(() => setLocalLoading(false));
        }, delay);
        return () => clearTimeout(t);
    }, [search, sortBy]);

    // Jamendo API — external, loads separately so it never blocks local content
    useEffect(() => {
        const delay = search ? 350 : 0;
        const t = setTimeout(() => {
            setJamendoLoading(true);
            api.get(`/jamendo/tracks?search=${search}&genre=${genre}&limit=20`)
                .then((r) => setJamendoSongs(r.data.tracks || []))
                .catch(() => {})
                .finally(() => setJamendoLoading(false));
        }, delay);
        return () => clearTimeout(t);
    }, [search, genre]);

    const allSongs = [...localSongs, ...jamendoSongs];

    return (
        <div className="flex flex-col gap-8 pb-8">
            {/* Hero greeting */}
            <div className="relative px-6 pt-8 pb-6 overflow-hidden">
                <div className="absolute inset-0 bg-linear-to-b from-green-900/30 to-transparent pointer-events-none" />
                <h1 className="text-3xl font-bold text-white relative">
                    {greeting()}{user ? `, ${user.username}` : ""}
                </h1>
                <p className="text-gray-400 mt-1 text-sm relative">What do you want to listen to today?</p>
            </div>

            {/* Filters */}
            <div className="px-6 flex flex-wrap gap-2">
                <div className="relative flex-1 min-w-56">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">🔍</span>
                    <input
                        className="w-full bg-gray-900 border border-gray-800 rounded-full pl-10 pr-5 py-2.5 text-sm text-white outline-none focus:border-green-500 placeholder-gray-500 transition"
                        placeholder="Search songs or artists..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <select
                    className="bg-gray-900 border border-gray-800 text-sm text-gray-300 rounded-full px-4 py-2.5 outline-none focus:border-green-500 transition cursor-pointer"
                    value={genre}
                    onChange={(e) => setGenre(e.target.value)}
                >
                    <option value="">All Genres</option>
                    {GENRES.map((g) => (
                        <option key={g} value={g}>{g.charAt(0).toUpperCase() + g.slice(1)}</option>
                    ))}
                </select>
                <select
                    className="bg-gray-900 border border-gray-800 text-sm text-gray-300 rounded-full px-4 py-2.5 outline-none focus:border-green-500 transition cursor-pointer"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                >
                    <option value="createdAt">Newest First</option>
                    <option value="playCount">Most Played</option>
                </select>
            </div>

            {/* Sections */}
            <div className="px-6 flex flex-col gap-10">
                {/* Artist uploads — only show if there are results or still loading */}
                {(localLoading || localSongs.length > 0) && (
                    <SectionRow
                        title="From Our Artists"
                        loading={localLoading}
                        songs={localSongs}
                        allSongs={allSongs}
                    />
                )}

                <SectionRow
                    title="Discover Free Music"
                    subtitle="600,000+ songs · Free · No copyright"
                    loading={jamendoLoading}
                    songs={jamendoSongs}
                    allSongs={allSongs}
                />
            </div>
        </div>
    );
}
