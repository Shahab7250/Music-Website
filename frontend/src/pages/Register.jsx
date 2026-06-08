import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuthStore from "../store/authStore";

export default function Register() {
    const [form, setForm] = useState({ username: "", email: "", password: "", role: "user" });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const { register } = useAuthStore();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            await register(form.username, form.email, form.password, form.role);
            navigate("/");
        } catch (err) {
            setError(err.response?.data?.message || "Registration failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-full flex items-center justify-center p-6 relative">
            <div className="absolute inset-0 bg-linear-to-br from-green-900/20 via-transparent to-blue-900/20 pointer-events-none" />

            <div className="w-full max-w-sm relative">
                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-14 h-14 bg-green-500 rounded-full mb-4 shadow-lg shadow-green-500/30">
                        <svg viewBox="0 0 24 24" className="w-7 h-7 fill-black">
                            <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.586 14.424a.622.622 0 01-.857.207c-2.348-1.435-5.304-1.76-8.785-.964a.622.622 0 01-.277-1.215c3.809-.87 7.076-.496 9.712 1.115a.623.623 0 01.207.857zm1.223-2.722a.78.78 0 01-1.072.257c-2.687-1.652-6.785-2.131-9.965-1.166a.78.78 0 01-.973-.519.781.781 0 01.52-.973c3.632-1.102 8.147-.568 11.233 1.329a.78.78 0 01.257 1.072zm.105-2.835C14.692 8.95 9.375 8.775 6.297 9.71a.937.937 0 11-.543-1.794c3.532-1.072 9.404-.865 13.115 1.338a.937.937 0 01-.955 1.613z"/>
                        </svg>
                    </div>
                    <h1 className="text-2xl font-bold text-white">Sign up for free</h1>
                    <p className="text-gray-500 text-sm mt-1">No credit card needed</p>
                </div>

                <div className="bg-gray-900 rounded-2xl p-8 flex flex-col gap-5 border border-gray-800">
                    {error && (
                        <div className="text-sm text-red-400 bg-red-400/10 border border-red-400/20 px-4 py-3 rounded-xl text-center">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Username</label>
                            <input
                                className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500/50 transition placeholder-gray-600"
                                placeholder="your_username"
                                value={form.username}
                                onChange={(e) => setForm({ ...form, username: e.target.value })}
                                required
                            />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Email</label>
                            <input
                                type="email"
                                className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500/50 transition placeholder-gray-600"
                                placeholder="you@example.com"
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                                required
                            />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Password</label>
                            <input
                                type="password"
                                className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500/50 transition placeholder-gray-600"
                                placeholder="••••••••"
                                value={form.password}
                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                                required
                            />
                        </div>

                        {/* Role selector */}
                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">I am a...</label>
                            <div className="grid grid-cols-2 gap-2">
                                {[
                                    { value: "user", icon: "🎧", label: "Listener" },
                                    { value: "artist", icon: "🎤", label: "Artist" },
                                ].map(({ value, icon, label }) => (
                                    <button
                                        key={value}
                                        type="button"
                                        onClick={() => setForm({ ...form, role: value })}
                                        className={`py-3 rounded-xl text-sm font-semibold transition border-2 ${
                                            form.role === value
                                                ? "bg-green-500/20 border-green-500 text-green-400"
                                                : "bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500"
                                        }`}
                                    >
                                        <span className="block text-xl mb-1">{icon}</span>
                                        {label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-green-500 hover:bg-green-400 text-black font-bold py-3 rounded-full mt-1 transition hover:scale-105 disabled:opacity-50 disabled:scale-100 shadow-lg shadow-green-500/20"
                        >
                            {loading ? "Creating account..." : "Create Account"}
                        </button>
                    </form>

                    <div className="border-t border-gray-800 pt-4 text-center">
                        <p className="text-sm text-gray-500">
                            Already have an account?{" "}
                            <Link to="/login" className="text-white hover:text-green-400 font-medium transition">
                                Log in
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
