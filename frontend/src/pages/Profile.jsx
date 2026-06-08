import { useEffect, useState } from "react";
import api from "../api/axios";
import useAuthStore from "../store/authStore";
import MusicCard from "../components/MusicCard";

export default function Profile() {
    const { user } = useAuthStore();
    const [profile, setProfile] = useState(null);
    const [uploads, setUploads] = useState([]);

    useEffect(() => {
        api.get("/auth/profile").then((r) => setProfile(r.data.user));
        if (user?.role === "artist") {
            api.get("/music/my-uploads").then((r) => setUploads(r.data.musics || []));
        }
    }, [user]);

    if (!profile) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-8 pb-8">
            {/* Profile header with gradient */}
            <div className="relative px-6 pt-8 pb-6 overflow-hidden">
                <div className="absolute inset-0 bg-linear-to-b from-blue-900/40 to-transparent pointer-events-none" />
                <div className="relative flex items-end gap-6">
                    <div className="w-24 h-24 rounded-full bg-linear-to-br from-green-400 to-blue-600 flex items-center justify-center text-4xl font-bold text-white shadow-2xl shrink-0">
                        {profile.username[0].toUpperCase()}
                    </div>
                    <div className="pb-1">
                        <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Profile</p>
                        <h1 className="text-3xl font-bold text-white">{profile.username}</h1>
                        <div className="flex items-center gap-4 mt-2">
                            <p className="text-gray-400 text-sm">{profile.email}</p>
                            <span className="text-xs bg-green-500/20 text-green-400 px-2.5 py-0.5 rounded-full capitalize font-medium">
                                {profile.role}
                            </span>
                        </div>
                        <div className="flex gap-6 mt-3">
                            <div>
                                <span className="text-white font-bold">{profile.followers?.length || 0}</span>
                                <span className="text-gray-500 text-sm ml-1">Followers</span>
                            </div>
                            <div>
                                <span className="text-white font-bold">{profile.following?.length || 0}</span>
                                <span className="text-gray-500 text-sm ml-1">Following</span>
                            </div>
                            {user?.role === "artist" && (
                                <div>
                                    <span className="text-white font-bold">{uploads.length}</span>
                                    <span className="text-gray-500 text-sm ml-1">Songs</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="px-6 flex flex-col gap-8">
                {/* Followers */}
                {profile.followers?.length > 0 && (
                    <section>
                        <h2 className="text-lg font-bold text-white mb-3">Followers</h2>
                        <div className="flex flex-wrap gap-2">
                            {profile.followers.map((f) => (
                                <span key={f._id} className="flex items-center gap-2 bg-gray-900 text-gray-300 text-sm px-3 py-1.5 rounded-full">
                                    <span className="w-5 h-5 rounded-full bg-linear-to-br from-green-400 to-blue-500 flex items-center justify-center text-xs font-bold text-white">
                                        {f.username[0].toUpperCase()}
                                    </span>
                                    {f.username}
                                </span>
                            ))}
                        </div>
                    </section>
                )}

                {/* Artist uploads */}
                {user?.role === "artist" && (
                    <section>
                        <div className="flex items-baseline gap-3 mb-4">
                            <h2 className="text-lg font-bold text-white">My Uploads</h2>
                            <span className="text-sm text-gray-500">{uploads.length} songs</span>
                        </div>
                        {uploads.length === 0 ? (
                            <div className="bg-gray-900 rounded-2xl p-8 text-center">
                                <p className="text-gray-400 text-sm mb-1">No songs uploaded yet</p>
                                <p className="text-gray-600 text-xs">Go to Upload Song to add your music</p>
                            </div>
                        ) : (
                            <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
                                {uploads.map((song) => (
                                    <div key={song._id} className="w-44 shrink-0">
                                        <MusicCard song={song} allSongs={uploads} />
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                )}
            </div>
        </div>
    );
}
