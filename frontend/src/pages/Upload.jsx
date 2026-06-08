import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Upload() {
    const [form, setForm] = useState({ title: "", artistName: "", genre: "" });
    const [musicFile, setMusicFile] = useState(null);
    const [coverFile, setCoverFile] = useState(null);
    const [coverPreview, setCoverPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const navigate = useNavigate();

    const handleCoverChange = (e) => {
        const file = e.target.files[0];
        setCoverFile(file);
        if (file) setCoverPreview(URL.createObjectURL(file));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!musicFile) return setError("Please select an MP3 file");
        setError("");
        setLoading(true);

        const formData = new FormData();
        formData.append("title", form.title);
        formData.append("artistName", form.artistName);
        formData.append("genre", form.genre);
        formData.append("music", musicFile);
        if (coverFile) formData.append("cover", coverFile);

        try {
            await api.post("/music/upload", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            setSuccess("Song uploaded successfully!");
            setTimeout(() => navigate("/"), 1500);
        } catch (err) {
            setError(err.response?.data?.message || "Upload failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col gap-6 pb-8">
            {/* Header */}
            <div className="relative px-6 pt-8 pb-6 overflow-hidden">
                <div className="absolute inset-0 bg-linear-to-b from-purple-900/30 to-transparent pointer-events-none" />
                <h1 className="text-3xl font-bold text-white relative">Upload a Song</h1>
                <p className="text-gray-400 mt-1 text-sm relative">Share your music with the world</p>
            </div>

            <div className="px-6">
                <div className="max-w-lg bg-gray-900 rounded-2xl p-6 border border-gray-800 flex flex-col gap-6">
                    {error && (
                        <div className="text-sm text-red-400 bg-red-400/10 border border-red-400/20 px-4 py-3 rounded-xl">
                            {error}
                        </div>
                    )}
                    {success && (
                        <div className="text-sm text-green-400 bg-green-400/10 border border-green-400/20 px-4 py-3 rounded-xl">
                            {success}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                        {/* Cover + fields side by side */}
                        <div className="flex gap-4 items-start">
                            {/* Cover picker */}
                            <div
                                className="w-28 h-28 rounded-xl overflow-hidden bg-gray-800 border-2 border-dashed border-gray-600 hover:border-green-500 cursor-pointer transition shrink-0 flex items-center justify-center"
                                onClick={() => document.getElementById("cover-input").click()}
                            >
                                {coverPreview ? (
                                    <img src={coverPreview} className="w-full h-full object-cover" alt="Cover" />
                                ) : (
                                    <div className="text-center px-2">
                                        <p className="text-2xl">🖼</p>
                                        <p className="text-gray-500 text-xs mt-1">Cover art</p>
                                    </div>
                                )}
                            </div>
                            <input id="cover-input" type="file" accept="image/*" className="hidden" onChange={handleCoverChange} />

                            {/* Text fields */}
                            <div className="flex flex-col gap-3 flex-1">
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Song Title *</label>
                                    <input
                                        className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-green-500 transition placeholder-gray-600"
                                        placeholder="e.g. Tum Hi Ho"
                                        value={form.title}
                                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Artist Name</label>
                                    <input
                                        className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-green-500 transition placeholder-gray-600"
                                        placeholder="e.g. Arijit Singh"
                                        value={form.artistName}
                                        onChange={(e) => setForm({ ...form, artistName: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Genre */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Genre</label>
                            <input
                                className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-green-500 transition placeholder-gray-600"
                                placeholder="e.g. Bollywood, Pop, Rock"
                                value={form.genre}
                                onChange={(e) => setForm({ ...form, genre: e.target.value })}
                            />
                        </div>

                        {/* MP3 picker */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">MP3 File *</label>
                            <div
                                className={`bg-gray-800 border-2 border-dashed rounded-xl px-4 py-6 text-center cursor-pointer transition ${
                                    musicFile ? "border-green-500 bg-green-500/5" : "border-gray-600 hover:border-gray-400"
                                }`}
                                onClick={() => document.getElementById("music-input").click()}
                            >
                                {musicFile ? (
                                    <div>
                                        <p className="text-green-400 text-sm font-medium">✓ {musicFile.name}</p>
                                        <p className="text-gray-500 text-xs mt-1">
                                            {(musicFile.size / 1024 / 1024).toFixed(1)} MB
                                        </p>
                                    </div>
                                ) : (
                                    <div>
                                        <p className="text-2xl mb-2">🎵</p>
                                        <p className="text-gray-400 text-sm">Click to select an MP3 file</p>
                                        <p className="text-gray-600 text-xs mt-1">MP3, up to 50MB</p>
                                    </div>
                                )}
                            </div>
                            <input
                                id="music-input"
                                type="file"
                                accept="audio/mpeg,audio/mp3"
                                className="hidden"
                                onChange={(e) => setMusicFile(e.target.files[0])}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-green-500 hover:bg-green-400 text-black font-bold py-3 rounded-full transition hover:scale-105 disabled:opacity-50 disabled:scale-100 shadow-lg shadow-green-500/20"
                        >
                            {loading ? "Uploading..." : "Upload Song"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
