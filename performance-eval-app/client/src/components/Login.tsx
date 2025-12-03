import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, User, Sparkles } from 'lucide-react';

const Login = () => {
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleAdminLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (login('admin', password)) {
            navigate('/admin');
        } else {
            setError('Invalid password');
        }
    };

    const handleGuestLogin = () => {
        login('guest');
        navigate('/');
    };

    return (
        <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-4">
            {/* Animated gradient background */}
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 animate-gradient-xy"></div>

            {/* Floating orbs for depth */}
            <div className="absolute top-20 left-20 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
            <div className="absolute top-40 right-20 w-72 h-72 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
            <div className="absolute -bottom-8 left-40 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>

            {/* Main card with glassmorphism */}
            <div className="relative max-w-md w-full">
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-blue-500 shadow-lg transform -skew-y-6 sm:skew-y-0 sm:-rotate-6 sm:rounded-3xl opacity-50 blur-sm"></div>

                <div className="relative bg-white bg-opacity-10 backdrop-blur-lg rounded-3xl shadow-2xl border border-white border-opacity-20 overflow-hidden">
                    {/* Glossy overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent pointer-events-none"></div>

                    <div className="relative px-8 py-10">
                        {/* Header */}
                        <div className="text-center mb-8">
                            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-400 to-indigo-600 rounded-2xl mb-4 shadow-lg">
                                <Sparkles className="w-8 h-8 text-white" />
                            </div>
                            <h2 className="text-4xl font-bold text-white mb-2 drop-shadow-lg">Welcome Back</h2>
                            <p className="text-white/80 text-sm"> Bk Performance Evaluation System by Biniyam Kebede</p>
                        </div>

                        <div className="space-y-5">
                            {/* Admin Login Card */}
                            <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20 shadow-xl hover:bg-white/15 transition-all duration-300 hover:scale-[1.02]">
                                <div className="flex items-center mb-4">
                                    <div className="w-10 h-10 bg-gradient-to-br from-indigo-400 to-purple-600 rounded-xl flex items-center justify-center mr-3 shadow-lg">
                                        <Lock className="w-5 h-5 text-white" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-white">Admin Access</h3>
                                </div>
                                <form onSubmit={handleAdminLogin} className="space-y-4">
                                    <div>
                                        <input
                                            type="password"
                                            placeholder="Enter Admin Password"
                                            className="w-full px-4 py-3 bg-white/20 backdrop-blur-sm border border-white/30 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent transition-all"
                                            value={password}
                                            onChange={(e) => {
                                                setPassword(e.target.value);
                                                setError('');
                                            }}
                                        />
                                        {error && (
                                            <p className="text-red-200 text-sm mt-2 bg-red-500/20 px-3 py-1 rounded-lg backdrop-blur-sm">
                                                {error}
                                            </p>
                                        )}
                                    </div>
                                    <button
                                        type="submit"
                                        className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white py-3 px-6 rounded-xl font-medium shadow-lg hover:shadow-xl hover:from-indigo-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-[1.02] active:scale-95"
                                    >
                                        Login as Admin
                                    </button>
                                </form>
                            </div>

                            {/* Divider */}
                            <div className="relative">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-white/30"></div>
                                </div>
                                <div className="relative flex justify-center text-sm">
                                    <span className="px-4 bg-white/10 backdrop-blur-sm text-white/80 rounded-full">Or</span>
                                </div>
                            </div>

                            {/* Guest Login Card */}
                            <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20 shadow-xl hover:bg-white/15 transition-all duration-300 hover:scale-[1.02]">
                                <div className="flex items-center mb-4">
                                    <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-600 rounded-xl flex items-center justify-center mr-3 shadow-lg">
                                        <User className="w-5 h-5 text-white" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-white">Employee Access</h3>
                                </div>
                                <button
                                    onClick={handleGuestLogin}
                                    className="w-full bg-white/20 backdrop-blur-sm border border-white/30 text-white py-3 px-6 rounded-xl font-medium shadow-lg hover:bg-white/30 transition-all duration-300 transform hover:scale-[1.02] active:scale-95"
                                >
                                    Continue as Guest
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="bg-white/5 backdrop-blur-sm px-8 py-4 border-t border-white/10 text-center">
                        <p className="text-white/60 text-sm">Secure • Modern • Efficient</p>
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes gradient-xy {
                    0%, 100% {
                        background-position: 0% 50%;
                    }
                    50% {
                        background-position: 100% 50%;
                    }
                }
                
                @keyframes blob {
                    0%, 100% {
                        transform: translate(0px, 0px) scale(1);
                    }
                    33% {
                        transform: translate(30px, -50px) scale(1.1);
                    }
                    66% {
                        transform: translate(-20px, 20px) scale(0.9);
                    }
                }
                
                .animate-gradient-xy {
                    background-size: 400% 400%;
                    animation: gradient-xy 15s ease infinite;
                }
                
                .animate-blob {
                    animation: blob 7s infinite;
                }
                
                .animation-delay-2000 {
                    animation-delay: 2s;
                }
                
                .animation-delay-4000 {
                    animation-delay: 4s;
                }
            `}</style>
        </div>
    );
};

export default Login;
