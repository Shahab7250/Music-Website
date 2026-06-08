import { create } from "zustand";
import api from "../api/axios";

const useAuthStore = create((set) => ({
    user: null,
    loading: true,

    fetchProfile: async () => {
        try {
            const { data } = await api.get("/auth/profile");
            set({ user: data.user, loading: false });
        } catch {
            set({ user: null, loading: false });
        }
    },

    login: async (username, password) => {
        const { data } = await api.post("/auth/login", { username, password });
        set({ user: data.user });
    },

    register: async (username, email, password, role) => {
        const { data } = await api.post("/auth/register", { username, email, password, role });
        set({ user: data.user });
    },

    logout: async () => {
        await api.post("/auth/logout");
        set({ user: null });
    },
}));

export default useAuthStore;
