import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, LogOut, AlertCircle, CheckCircle } from 'lucide-react';
import axios from '../api/axios';
import AuthContext from '../context/AuthContext';

const DoctorInactivePage = () => {
    const { logout, user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const handleRequestActivation = async () => {
        setLoading(true);
        setMessage('');
        setError(false);
        try {
            await axios.post('/doctor/request-activation');
            setMessage('Activation request sent successfully! Admin will be notified.');
            setError(false);
        } catch (err) {
            setMessage('Failed to send request. Please try again later.');
            setError(true);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
            {/* Top Bar with Logout */}
            <div className="absolute top-0 right-0 p-4">
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-gray-600 hover:text-red-600 font-medium transition-colors bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-200"
                >
                    <LogOut className="w-4 h-4" />
                    Logout
                </button>
            </div>

            <div className="bg-white max-w-lg w-full rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                <div className="bg-red-50 p-8 text-center border-b border-red-100">
                    <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                        <Lock className="w-8 h-8 text-red-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Account Inactive</h2>
                    <p className="text-gray-600">
                        Hello <span className="font-semibold text-gray-800">{user?.name}</span>, your account is currently deactivated.
                    </p>
                </div>

                <div className="p-8">
                    <div className="flex items-start gap-4 mb-8 bg-blue-50 p-4 rounded-xl border border-blue-100">
                        <AlertCircle className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
                        <div>
                            <h3 className="font-semibold text-blue-900 mb-1">Why am I seeing this?</h3>
                            <p className="text-sm text-blue-800/80">
                                Your account may have been deactivated by an administrator or is pending final verification.
                                You cannot access the dashboard until your account is reactivated.
                            </p>
                        </div>
                    </div>

                    {message && (
                        <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 ${error ? 'bg-red-50 text-red-700 border border-red-100' : 'bg-green-50 text-green-700 border border-green-100'}`}>
                            {error ? <AlertCircle className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
                            <p className="text-sm font-medium">{message}</p>
                        </div>
                    )}

                    <div className="space-y-4">
                        <button
                            onClick={handleRequestActivation}
                            disabled={loading}
                            className={`w-full py-3.5 px-4 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-all shadow-lg
                                ${loading
                                    ? 'bg-gray-400 cursor-not-allowed'
                                    : 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 hover:scale-[1.02] shadow-indigo-200'
                                }
                            `}
                        >
                            {loading ? (
                                'Sending Request...'
                            ) : (
                                <>
                                    <Mail className="w-5 h-5" />
                                    Request Reactivation
                                </>
                            )}
                        </button>
                    </div>

                    <div className="mt-8 text-center">
                        <p className="text-xs text-gray-400">
                            If you believe this is a mistake, please contact support directly.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DoctorInactivePage;
