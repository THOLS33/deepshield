import React from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";

import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import AppLayout from "@/components/AppLayout";

import Landing from "@/pages/Landing";
import About from "@/pages/About";
import Login from "@/pages/Login";
import Signup from "@/pages/Signup";
import ForgotPassword from "@/pages/ForgotPassword";
import Dashboard from "@/pages/Dashboard";
import Upload from "@/pages/Upload";
import History from "@/pages/History";
import Profile from "@/pages/Profile";
import Settings from "@/pages/Settings";
import Admin from "@/pages/Admin";
import NotFound from "@/pages/NotFound";

function RedirectIfAuthed({ children }) {
    const { user } = useAuth();
    if (user && user !== false) return <Navigate to="/dashboard" replace />;
    return children;
}

function Protected({ children, adminOnly }) {
    return (
        <ProtectedRoute adminOnly={adminOnly}>
            <AppLayout>{children}</AppLayout>
        </ProtectedRoute>
    );
}

export default function App() {
    return (
        <ThemeProvider>
            <BrowserRouter>
                <AuthProvider>
                    <Toaster
                        theme="dark"
                        position="top-right"
                        toastOptions={{
                            style: {
                                background: "hsl(240 16% 4%)",
                                color: "hsl(210 40% 98%)",
                                border: "1px solid hsl(240 14% 14%)",
                            },
                        }}
                    />
                    <Routes>
                        <Route path="/" element={<Landing />} />
                        <Route path="/about" element={<About />} />
                        <Route
                            path="/login"
                            element={
                                <RedirectIfAuthed>
                                    <Login />
                                </RedirectIfAuthed>
                            }
                        />
                        <Route
                            path="/signup"
                            element={
                                <RedirectIfAuthed>
                                    <Signup />
                                </RedirectIfAuthed>
                            }
                        />
                        <Route path="/forgot-password" element={<ForgotPassword />} />

                        <Route
                            path="/dashboard"
                            element={
                                <Protected>
                                    <Dashboard />
                                </Protected>
                            }
                        />
                        <Route
                            path="/upload"
                            element={
                                <Protected>
                                    <Upload />
                                </Protected>
                            }
                        />
                        <Route
                            path="/history"
                            element={
                                <Protected>
                                    <History />
                                </Protected>
                            }
                        />
                        <Route
                            path="/profile"
                            element={
                                <Protected>
                                    <Profile />
                                </Protected>
                            }
                        />
                        <Route
                            path="/settings"
                            element={
                                <Protected>
                                    <Settings />
                                </Protected>
                            }
                        />
                        <Route
                            path="/admin"
                            element={
                                <Protected adminOnly>
                                    <Admin />
                                </Protected>
                            }
                        />

                        <Route path="*" element={<NotFound />} />
                    </Routes>
                </AuthProvider>
            </BrowserRouter>
        </ThemeProvider>
    );
}
