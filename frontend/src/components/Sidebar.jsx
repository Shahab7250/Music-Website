import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../api/axios";
import useAuthStore from "../store/authStore";

function NavItem({ to, icon, label }) {
    const { pathname } = useLocation();
    const active = pathname === to;
    return (
        <Link
            to={to}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition ${
                active
                    ? "bg-white/10 text-white"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
            }`}
        >
            <span className="text-lg w-5 text-center">{icon}</span>
            {label}
        </Link>
    );
}

export default function Sidebar() {
    const { user } = useAuthStore();
    const [playlists, setPlaylists] = useState([]);
    const [newName, setNewName] = useState("");
    const navigate = useNavigate();
    const { pathname } = useLocation();

    useEffect(() => {
        api.get("/playlist").then((r) => setPlaylists(r.data.playlists || [])).catch(() => {});
    }, []);

    const createPlaylist = async (e) => {
        e.preventDefault();
        if (!newName.trim()) return;
        const { data } = await api.post("/playlist", { name: newName.trim() });
        setPlaylists((prev) => [...prev, data.playlist]);
        setNewName("");
        navigate(`/playlist/${data.playlist._id}`);
    };

    return (
        <aside className="w-60 shrink-0 bg-black flex flex-col overflow-hidden border-r border-white/5">
            {/* Navigation */}
            <div className="p-3 border-b border-white/5">
                <nav className="flex flex-col gap-1">
                    <NavItem to="/" icon="🏠" label="Home" />
                    <NavItem to="/profile" icon="👤" label="Profile" />
                    {user?.role === "artist" && (
                        <NavItem to="/upload" icon="⬆" label="Upload Song" />
                    )}
                </nav>
            </div>

            {/* Library */}
            <div className="flex-1 p-3 flex flex-col gap-2 overflow-hidden">
                <div className="flex items-center justify-between px-1 mb-1">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                        Your Library
                    </p>
                    <form onSubmit={createPlaylist}>
                        <button
                            type="submit"
                            title="Create playlist"
                            onClick={(e) => {
                                if (!newName.trim()) {
                                    e.preventDefault();
                                    setNewName("My Playlist");
                                }
                            }}
                            className="w-6 h-6 rounded-full bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white text-sm flex items-center justify-center transition"
                        >
                            +
                        </button>
                    </form>
                </div>

                {/* New playlist input (shown when name is being typed) */}
                {newName !== "" && (
                    <form onSubmit={createPlaylist} className="flex gap-1">
                        <input
                            autoFocus
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                            onBlur={() => setTimeout(() => setNewName(""), 200)}
                            placeholder="Playlist name..."
                            className="flex-1 text-xs bg-gray-800 rounded-lg px-3 py-2 outline-none text-white placeholder-gray-500 border border-gray-700 focus:border-green-500"
                        />
                        <button type="submit" className="text-green-400 hover:text-green-300 text-xs px-2 font-bold">
                            OK
                        </button>
                    </form>
                )}

                {/* Playlist list */}
                <div className="flex flex-col gap-0.5 overflow-y-auto scrollbar-hide flex-1">
                    {playlists.length === 0 ? (
                        <div className="px-2 py-4 text-center">
                            <p className="text-gray-600 text-xs">No playlists yet</p>
                            <p className="text-gray-700 text-xs mt-1">Click + to create one</p>
                        </div>
                    ) : (
                        playlists.map((pl) => {
                            const active = pathname === `/playlist/${pl._id}`;
                            return (
                                <Link
                                    key={pl._id}
                                    to={`/playlist/${pl._id}`}
                                    className={`flex items-center gap-3 px-2 py-2 rounded-lg transition group ${
                                        active ? "bg-white/10" : "hover:bg-white/5"
                                    }`}
                                >
                                    <div className="w-8 h-8 rounded bg-linear-to-br from-green-800 to-blue-900 flex items-center justify-center text-xs shrink-0">
                                        🎵
                                    </div>
                                    <div className="min-w-0">
                                        <p className={`text-sm truncate ${active ? "text-white" : "text-gray-300 group-hover:text-white"}`}>
                                            {pl.name}
                                        </p>
                                        <p className="text-xs text-gray-600">Playlist</p>
                                    </div>
                                </Link>
                            );
                        })
                    )}
                </div>
            </div>
        </aside>
    );
}
