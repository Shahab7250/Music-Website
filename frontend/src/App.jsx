import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";
import useAuthStore from "./store/authStore";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Player from "./components/Player";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Upload from "./pages/Upload";
import Profile from "./pages/Profile";
import Playlist from "./pages/Playlist";

function Layout({ children }) {
    const { user } = useAuthStore();
    return (
        <div className="flex flex-1 overflow-hidden">
            {user && <Sidebar />}
            <main className="flex-1 overflow-y-auto pb-24">{children}</main>
        </div>
    );
}

export default function App() {
    const { fetchProfile } = useAuthStore();

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    return (
        <BrowserRouter>
            <div className="flex flex-col h-screen bg-gray-950 text-white">
                <Navbar />
                <Layout>
                    <Routes>
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route
                            path="/"
                            element={
                                <ProtectedRoute>
                                    <Home />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/upload"
                            element={
                                <ProtectedRoute artistOnly>
                                    <Upload />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/profile"
                            element={
                                <ProtectedRoute>
                                    <Profile />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/playlist/:id"
                            element={
                                <ProtectedRoute>
                                    <Playlist />
                                </ProtectedRoute>
                            }
                        />
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </Layout>
                <Player />
            </div>
        </BrowserRouter>
    );
}
