import { useState, useContext } from 'react';
import axios from '../api/axios';
import AuthContext from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Activity, Eye, EyeOff } from 'lucide-react';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');

    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const { data } = await axios.post('/auth/login', { email, password });
            login(data);
            if (data.role === 'admin') navigate('/admin/dashboard');
            else if (data.role === 'doctor') {
                if (data.isActive === false) navigate('/doctor/inactive');
                else navigate('/doctor/dashboard');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed. Check details.');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-900 via-indigo-800 to-purple-900 p-4">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-8 rounded-2xl shadow-2xl w-full max-w-md relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 to-cyan-500"></div>

                <div className="text-center mb-8">
                    <div className="flex justify-center mb-4">
                        <div className="bg-white/20 p-3 rounded-full">
                            <Activity className="w-8 h-8 text-emerald-400" />
                        </div>
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">
                        Welcome Back
                    </h2>
                    <p className="text-indigo-200 text-sm">Sign in to the Clinic Portal</p>
                </div>

                {error && (
                    <div className="bg-red-500/20 border border-red-500/50 text-red-100 p-3 mb-6 rounded-lg text-sm text-center backdrop-blur-sm animate-pulse">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-indigo-100 text-xs font-semibold uppercase tracking-wider mb-2 pl-1">Email Address</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Mail className="h-5 w-5 text-indigo-300 group-focus-within:text-emerald-400 transition-colors" />
                            </div>
                            <input
                                type="email"
                                className="w-full pl-10 pr-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400/50 focus:border-transparent text-white placeholder-gray-400 transition-all font-light"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                placeholder="name@clinic.com"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-indigo-100 text-xs font-semibold uppercase tracking-wider mb-2 pl-1">Password</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Lock className="h-5 w-5 text-indigo-300 group-focus-within:text-emerald-400 transition-colors" />
                            </div>
                            <input
                                type={showPassword ? 'text' : 'password'}
                                className="w-full pl-10 pr-12 py-3 bg-black/20 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400/50 focus:border-transparent text-white placeholder-gray-400 transition-all font-light"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                placeholder="••••••••"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute inset-y-0 right-0 pr-3 flex items-center text-indigo-300 hover:text-white transition-colors"
                            >
                                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                            </button>
                        </div>
                        <div className="flex justify-end mt-1">
                            <a href="/forgot-password" className="text-xs text-emerald-400 hover:text-emerald-300 hover:underline transition-colors">
                                Forgot Password?
                            </a>
                        </div>
                    </div>
                    <button
                        type="submit"
                        className="w-full py-3.5 rounded-xl text-white font-bold bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 shadow-lg shadow-emerald-500/20 transform hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
                    >
                        Sign In
                    </button>
                </form>

                <div className="mt-8 text-center border-t border-white/10 pt-6">
                    <p className="text-indigo-200 text-sm">
                        Doctor looking to join?{' '}
                        <a href="/doctor-register" className="text-emerald-400 font-semibold hover:text-emerald-300 hover:underline transition-colors">Apply here</a>
                    </p>
                </div>

                <div className="mt-6 text-center text-xs text-indigo-400/60">
                    &copy; 2025 Clinic Management System
                </div>
            </div>
        </div>
    );
};

export default Login;
