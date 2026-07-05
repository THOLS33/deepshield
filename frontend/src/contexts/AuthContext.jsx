import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import api, { formatApiErrorDetail, setAuthToken, getAuthToken } from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null); // null = loading, false = unauth, object = user
    const [error, setError] = useState("");
    const authoritative = useRef(false); // once true, only user actions may downgrade to false

    const fetchMe = useCallback(async () => {
        try {
            const { data } = await api.get("/auth/me");
            authoritative.current = true;
            setUser(data);
        } catch {
            if (!authoritative.current) setUser(false);
        }
    }, []);

    useEffect(() => {
        if (!getAuthToken()) {
            // no token yet — treat as unauth without a wasted /me call
            setUser(false);
        } else {
            fetchMe();
        }
    }, [fetchMe]);

    const login = async (email, password) => {
        setError("");
        try {
            const { data } = await api.post("/auth/login", { email, password });
            if (data.access_token) setAuthToken(data.access_token);
            authoritative.current = true;
            setUser(data);
            return { ok: true };
        } catch (e) {
            const msg = formatApiErrorDetail(e.response?.data?.detail) || e.message;
            setError(msg);
            return { ok: false, error: msg };
        }
    };

    const signup = async (name, email, password) => {
        setError("");
        try {
            const { data } = await api.post("/auth/signup", { name, email, password });
            if (data.access_token) setAuthToken(data.access_token);
            authoritative.current = true;
            setUser(data);
            return { ok: true };
        } catch (e) {
            const msg = formatApiErrorDetail(e.response?.data?.detail) || e.message;
            setError(msg);
            return { ok: false, error: msg };
        }
    };

    const logout = async () => {
        try {
            await api.post("/auth/logout");
        } catch {
            /* ignore */
        }
        setAuthToken(null);
        authoritative.current = false;
        setUser(false);
    };

    const forgotPassword = async (email) => {
        try {
            const { data } = await api.post("/auth/forgot-password", { email });
            return { ok: true, dev_token: data.dev_token };
        } catch (e) {
            return { ok: false, error: formatApiErrorDetail(e.response?.data?.detail) };
        }
    };

    const resetPassword = async (token, password) => {
        try {
            await api.post("/auth/reset-password", { token, password });
            return { ok: true };
        } catch (e) {
            return { ok: false, error: formatApiErrorDetail(e.response?.data?.detail) };
        }
    };

    const refresh = fetchMe;

    return (
        <AuthContext.Provider
            value={{ user, error, login, signup, logout, forgotPassword, resetPassword, refresh, setUser }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
