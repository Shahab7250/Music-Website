import { Link, useNavigate } from "react-router-dom";
import useAuthStore from "../store/authStore";

export default function Navbar() {
    const { user, logout } = useAuthStore();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate("/login");
    };

    return (
        <nav className="flex items-center justify-between px-6 py-3 bg-black/80 backdrop-blur-sm border-b border-white/5 shrink-0 z-40">
            <Link to="/" className="flex items-center gap-2">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-black">
                        <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.586 14.424a.622.622 0 01-.857.207c-2.348-1.435-5.304-1.76-8.785-.964a.622.622 0 01-.277-1.215c3.809-.87 7.076-.496 9.712 1.115a.623.623 0 01.207.857zm1.223-2.722a.78.78 0 01-1.072.257c-2.687-1.652-6.785-2.131-9.965-1.166a.78.78 0 01-.973-.519.781.781 0 01.52-.973c3.632-1.102 8.147-.568 11.233 1.329a.78.78 0 01.257 1.072zm.105-2.835C14.692 8.95 9.375 8.775 6.297 9.71a.937.937 0 11-.543-1.794c3.532-1.072 9.404-.865 13.115 1.338a.937.937 0 01-.955 1.613z"/>
                    </svg>
                </div>
                <span className="text-white font-bold text-lg tracking-tight">Bajao</span>
            </Link>

            <div className="flex items-center gap-4">
                {user ? (
                    <>
                        <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-linear-to-br from-green-400 to-blue-500 flex items-center justify-center text-xs font-bold text-white">
                                {user.username[0].toUpperCase()}
                            </div>
                            <span className="text-sm text-gray-300 hidden sm:block">
                                {user.username}
                                <span className="ml-1 text-xs text-gray-500 capitalize">· {user.role}</span>
                            </span>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="text-xs text-gray-500 hover:text-white px-3 py-1.5 rounded-full border border-gray-700 hover:border-gray-500 transition"
                        >
                            Log out
                        </button>
                    </>
                ) : (
                    <div className="flex gap-3">
                        <Link to="/login" className="text-sm text-gray-300 hover:text-white transition">
                            Log in
                        </Link>
                        <Link to="/register" className="text-sm bg-white text-black font-semibold px-4 py-1.5 rounded-full hover:scale-105 transition">
                            Sign up
                        </Link>
                    </div>
                )}
            </div>
        </nav>
    );
}
