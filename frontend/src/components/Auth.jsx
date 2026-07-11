import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Mail, Lock, User } from 'lucide-react';

import { login, signup, setAuthToken } from '../utils/api';

export default function Auth({ onAuthSuccess }) {
    const [loading, setLoading] = useState(false);
    const [isSignUp, setIsSignUp] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [username, setUsername] = useState('');
    const [errorMsg, setErrorMsg] = useState(null);

    const handleAuth = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrorMsg(null);

        try {
            if (isSignUp) {
                // Sign up using custom backend
                const data = await signup(username || email.split('@')[0], email, password);
                if (data.token) {
                    setAuthToken(data.token);
                    localStorage.setItem('cleancity_user', JSON.stringify({ name: data.name, email: data.email, _id: data._id }));
                    onAuthSuccess(data);
                } else {
                    // if it just succeeds but doesn't auto-login, show message
                    alert('Check your email for verification link or login now!');
                    setIsSignUp(false);
                }
            } else {
                // Sign in using custom backend
                const data = await login(email, password);
                if (data.token) {
                    setAuthToken(data.token);
                    localStorage.setItem('cleancity_user', JSON.stringify({ name: data.name, email: data.email, _id: data._id }));
                    onAuthSuccess(data);
                } else {
                    throw new Error('No token received from backend');
                }
            }
        } catch (error) {
            console.error("Authentication error:", error);
            setErrorMsg(error.message || 'Authentication failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-md mx-auto bg-white p-8 rounded-xl shadow-lg">
            <h2 className="text-2xl font-bold mb-6 text-center">
                {isSignUp ? 'Create Account' : 'Welcome Back'}
            </h2>
            {errorMsg && (
                <div className="p-3 mb-4 bg-red-50 border-2 border-red-200 rounded-xl text-red-600 text-sm flex items-center gap-2">
                    <span>{errorMsg}</span>
                </div>
            )}

            <form onSubmit={handleAuth}>
                {isSignUp && (
                    <div className="mb-4">
                        <label className="block text-sm font-semibold mb-2">Username</label>
                        <div className="relative">
                            <User className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
                                placeholder="Your username"
                                required
                            />
                        </div>
                    </div>
                )}

                <div className="mb-4">
                    <label className="block text-sm font-semibold mb-2">Email</label>
                    <div className="relative">
                        <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
                            placeholder="you@example.com"
                            required
                        />
                    </div>
                </div>

                <div className="mb-6">
                    <label className="block text-sm font-semibold mb-2">Password</label>
                    <div className="relative">
                        <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
                            placeholder="••••••••"
                            required
                        />
                    </div>
                </div>

                <button
                    onClick={handleAuth}
                    disabled={loading}
                    className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 disabled:bg-gray-400"
                >
                    {loading ? 'Loading...' : isSignUp ? 'Sign Up' : 'Sign In'}
                </button>
            </form>

            <p className="text-center mt-4 text-sm text-gray-600">
                {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
                <button
                    onClick={() => setIsSignUp(!isSignUp)}
                    className="text-green-600 font-semibold"
                >
                    {isSignUp ? 'Sign In' : 'Sign Up'}
                </button>
            </p>
        </div >
    );
}