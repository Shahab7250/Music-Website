import axios from "axios";

const api = axios.create({
    baseURL: "/api",
    withCredentials: true,
});

// These endpoints return 401 intentionally — don't try to refresh on them
const SKIP_REFRESH = ["/auth/login", "/auth/register", "/auth/refresh-token", "/auth/profile"];

api.interceptors.response.use(
    (res) => res,
    async (err) => {
        const url = err.config?.url || "";
        const skip = SKIP_REFRESH.some((e) => url.includes(e));

        if (err.response?.status === 401 && !err.config._retry && !skip) {
            err.config._retry = true;
            try {
                await api.post("/auth/refresh-token");
                return api(err.config);
            } catch {
                // Silently reject — ProtectedRoute will redirect to /login
            }
        }
        return Promise.reject(err);
    }
);

export default api;
