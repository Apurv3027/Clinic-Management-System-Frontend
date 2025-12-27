import { useState, useEffect, useContext } from 'react';
import axios from '../api/axios';
import AuthContext from '../context/AuthContext';
import { User, Mail, Phone, Save, Loader, AlertCircle, Lock, CheckCircle, Camera, Shield } from 'lucide-react';

const DoctorProfile = () => {
    const { user, login } = useContext(AuthContext);
    const [profile, setProfile] = useState({
        name: '',
        email: '',
        mobile: '',
        status: '',
        createdAt: ''
    });
    const [passwords, setPasswords] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const [loadingProfile, setLoadingProfile] = useState(true);
    const [savingProfile, setSavingProfile] = useState(false);
    const [savingPassword, setSavingPassword] = useState(false);

    const [profileMessage, setProfileMessage] = useState('');
    const [profileError, setProfileError] = useState('');
    const [passwordMessage, setPasswordMessage] = useState('');
    const [passwordError, setPasswordError] = useState('');

    const [activeTab, setActiveTab] = useState('personal'); // 'personal' or 'security'

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const { data } = await axios.get('/doctor/profile');
            setProfile({
                name: data.name,
                email: data.email,
                mobile: data.mobile || '',
                status: data.status || 'pending',
                createdAt: data.createdAt || ''
            });
        } catch (err) {
            setProfileError('Failed to load profile');
            console.error(err);
        } finally {
            setLoadingProfile(false);
        }
    };

    const handleProfileChange = (e) => {
        setProfile({ ...profile, [e.target.name]: e.target.value });
    };

    const handlePasswordChange = (e) => {
        setPasswords({ ...passwords, [e.target.name]: e.target.value });
    };

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setSavingProfile(true);
        setProfileMessage('');
        setProfileError('');

        // Basic validation
        if (profile.mobile && !/^\d{10}$/.test(profile.mobile)) {
            setProfileError('Mobile number must be 10 digits');
            setSavingProfile(false);
            return;
        }

        try {
            const { data } = await axios.put('/doctor/profile', profile);
            setProfileMessage('Profile updated successfully');
            if (user.name !== data.name || user.email !== data.email) {
                login(data);
            }
        } catch (err) {
            setProfileError(err.response?.data?.message || 'Failed to update profile');
        } finally {
            setSavingProfile(false);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setPasswordMessage('');
        setPasswordError('');

        if (passwords.newPassword !== passwords.confirmPassword) {
            setPasswordError('New passwords do not match');
            return;
        }

        if (passwords.newPassword.length < 6) {
            setPasswordError('Password must be at least 6 characters');
            return;
        }

        setSavingPassword(true);

        try {
            await axios.put('/doctor/change-password', {
                currentPassword: passwords.currentPassword,
                newPassword: passwords.newPassword
            });
            setPasswordMessage('Password changed successfully');
            setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (err) {
            setPasswordError(err.response?.data?.message || 'Failed to change password');
        } finally {
            setSavingPassword(false);
        }
    };

    if (loadingProfile) return (
        <div className="min-h-screen flex justify-center items-center bg-gray-50">
            <Loader className="animate-spin text-emerald-600 w-12 h-12" />
        </div>
    );

    const getInitials = (name) => {
        return name
            ?.split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
    };

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'approved': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
            case 'rejected': return 'bg-red-50 text-red-700 border-red-100';
            case 'pending': return 'bg-amber-50 text-amber-700 border-amber-100';
            default: return 'bg-gray-50 text-gray-700 border-gray-100';
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    return (
        <div className="min-h-screen bg-gray-50/50 pb-12">
            {/* Header Banner */}
            <div className="h-48 bg-gradient-to-r from-emerald-600 to-teal-700 w-full relative">
                <div className="absolute inset-0 bg-black/10"></div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                    {/* Left Column: Profile Card */}
                    <div className="lg:col-span-4 space-y-6">
                        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                            <div className="p-8 flex flex-col items-center">
                                <div className="relative group">
                                    <div className="w-32 h-32 rounded-full bg-emerald-100 border-4 border-white shadow-lg flex items-center justify-center text-3xl font-bold text-emerald-700 select-none">
                                        {getInitials(profile.name)}
                                    </div>
                                    {/* Camera button removed as requested */}
                                </div>

                                <h2 className="mt-4 text-2xl font-bold text-gray-900">{profile.name}</h2>
                                <p className="text-gray-500 font-medium">{profile.email}</p>

                                <div className="mt-6 w-full flex justify-center gap-2">
                                    <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-semibold uppercase tracking-wide border border-blue-100">
                                        Doctor
                                    </span>
                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide border ${getStatusColor(profile.status)}`}>
                                        {profile.status}
                                    </span>
                                </div>

                                <div className="mt-4 text-xs text-gray-400 font-medium">
                                    Member since {formatDate(profile.createdAt)}
                                </div>
                            </div>

                            <div className="border-t border-gray-100 bg-gray-50/50 p-4">
                                <div className="space-y-2">
                                    <button
                                        onClick={() => setActiveTab('personal')}
                                        className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 transition-all ${activeTab === 'personal'
                                            ? 'bg-white text-emerald-700 shadow-sm border border-emerald-100 ring-1 ring-emerald-50 font-medium'
                                            : 'text-gray-600 hover:bg-white hover:text-gray-900 hover:shadow-sm'
                                            }`}
                                    >
                                        <User className="w-5 h-5" />
                                        Personal Information
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('security')}
                                        className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 transition-all ${activeTab === 'security'
                                            ? 'bg-white text-emerald-700 shadow-sm border border-emerald-100 ring-1 ring-emerald-50 font-medium'
                                            : 'text-gray-600 hover:bg-white hover:text-gray-900 hover:shadow-sm'
                                            }`}
                                    >
                                        <Shield className="w-5 h-5" />
                                        Security & Password
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Details & Forms */}
                    <div className="lg:col-span-8">
                        {activeTab === 'personal' && (
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/30">
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900">Personal Details</h3>
                                        <p className="text-sm text-gray-500 mt-1">Update your personal information here</p>
                                    </div>
                                    <User className="w-10 h-10 text-emerald-100" />
                                </div>

                                <div className="p-8">
                                    {profileMessage && (
                                        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-lg mb-6 flex items-center gap-3">
                                            <CheckCircle className="w-5 h-5 flex-shrink-0" />
                                            <p className="text-sm font-medium">{profileMessage}</p>
                                        </div>
                                    )}

                                    {profileError && (
                                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 flex items-center gap-3">
                                            <AlertCircle className="w-5 h-5 flex-shrink-0" />
                                            <p className="text-sm font-medium">{profileError}</p>
                                        </div>
                                    )}

                                    <form onSubmit={handleProfileSubmit} className="space-y-6">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <label className="text-sm font-semibold text-gray-700">Full Name</label>
                                                <div className="relative">
                                                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                                        <User className="h-5 w-5 text-gray-400" />
                                                    </div>
                                                    <input
                                                        type="text"
                                                        name="name"
                                                        value={profile.name}
                                                        onChange={handleProfileChange}
                                                        className="pl-11 block w-full rounded-xl border-gray-200 bg-gray-50 focus:bg-white focus:border-emerald-500 focus:ring-emerald-500 transition-all sm:text-sm py-2.5"
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <label className="text-sm font-semibold text-gray-700">Mobile Number</label>
                                                <div className="relative">
                                                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                                        <Phone className="h-5 w-5 text-gray-400" />
                                                    </div>
                                                    <input
                                                        type="text"
                                                        name="mobile"
                                                        value={profile.mobile}
                                                        onChange={(e) => {
                                                            const value = e.target.value;
                                                            // Only allow numeric input
                                                            if (/^\d*$/.test(value)) {
                                                                handleProfileChange(e);
                                                            }
                                                        }}
                                                        maxLength={10}
                                                        className="pl-11 block w-full rounded-xl border-gray-200 bg-gray-50 focus:bg-white focus:border-emerald-500 focus:ring-emerald-500 transition-all sm:text-sm py-2.5"
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            <div className="col-span-1 md:col-span-2 space-y-2">
                                                <label className="text-sm font-semibold text-gray-700">Email Address</label>
                                                <div className="relative group">
                                                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                                        <Mail className="h-5 w-5 text-gray-400 group-hover:text-emerald-500 transition-colors" />
                                                    </div>
                                                    <input
                                                        type="email"
                                                        name="email"
                                                        value={profile.email}
                                                        disabled
                                                        className="pl-11 block w-full rounded-xl border-gray-200 bg-gray-100 text-gray-500 cursor-not-allowed focus:border-gray-200 focus:ring-0 transition-all sm:text-sm py-2.5"
                                                    />
                                                </div>
                                                <p className="text-xs text-gray-500 pl-1">This email will be used for login and notifications.</p>
                                            </div>
                                        </div>

                                        <div className="pt-4 flex justify-end">
                                            <button
                                                type="submit"
                                                disabled={savingProfile}
                                                className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl shadow-lg shadow-emerald-600/20 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:hover:scale-100"
                                            >
                                                {savingProfile ? (
                                                    <Loader className="animate-spin w-4 h-4" />
                                                ) : (
                                                    <Save className="w-4 h-4" />
                                                )}
                                                Save Changes
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        )}

                        {activeTab === 'security' && (
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/30">
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900">Security Settings</h3>
                                        <p className="text-sm text-gray-500 mt-1">Manage your password and security</p>
                                    </div>
                                    <Shield className="w-10 h-10 text-emerald-100" />
                                </div>

                                <div className="p-8">
                                    {passwordMessage && (
                                        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-lg mb-6 flex items-center gap-3">
                                            <CheckCircle className="w-5 h-5 flex-shrink-0" />
                                            <p className="text-sm font-medium">{passwordMessage}</p>
                                        </div>
                                    )}

                                    {passwordError && (
                                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 flex items-center gap-3">
                                            <AlertCircle className="w-5 h-5 flex-shrink-0" />
                                            <p className="text-sm font-medium">{passwordError}</p>
                                        </div>
                                    )}

                                    <form onSubmit={handlePasswordSubmit} className="space-y-6 max-w-2xl">
                                        <div className="space-y-2">
                                            <label className="text-sm font-semibold text-gray-700">Current Password</label>
                                            <div className="relative">
                                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                                    <Lock className="h-5 w-5 text-gray-400" />
                                                </div>
                                                <input
                                                    type="password"
                                                    name="currentPassword"
                                                    value={passwords.currentPassword}
                                                    onChange={handlePasswordChange}
                                                    className="pl-11 block w-full rounded-xl border-gray-200 bg-gray-50 focus:bg-white focus:border-emerald-500 focus:ring-emerald-500 transition-all sm:text-sm py-2.5"
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div className="bg-emerald-50/50 rounded-xl p-6 border border-emerald-100/50 space-y-6">
                                            <div className="space-y-2">
                                                <label className="text-sm font-semibold text-gray-700">New Password</label>
                                                <div className="relative">
                                                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                                        <Lock className="h-5 w-5 text-gray-400" />
                                                    </div>
                                                    <input
                                                        type="password"
                                                        name="newPassword"
                                                        value={passwords.newPassword}
                                                        onChange={handlePasswordChange}
                                                        className="pl-11 block w-full rounded-xl border-gray-200 bg-white focus:border-emerald-500 focus:ring-emerald-500 transition-all sm:text-sm py-2.5"
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <label className="text-sm font-semibold text-gray-700">Confirm New Password</label>
                                                <div className="relative">
                                                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                                        <Lock className="h-5 w-5 text-gray-400" />
                                                    </div>
                                                    <input
                                                        type="password"
                                                        name="confirmPassword"
                                                        value={passwords.confirmPassword}
                                                        onChange={handlePasswordChange}
                                                        className="pl-11 block w-full rounded-xl border-gray-200 bg-white focus:border-emerald-500 focus:ring-emerald-500 transition-all sm:text-sm py-2.5"
                                                        required
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="pt-4 flex justify-end">
                                            <button
                                                type="submit"
                                                disabled={savingPassword}
                                                className="flex items-center gap-2 px-6 py-2.5 bg-gray-900 hover:bg-black text-white text-sm font-semibold rounded-xl shadow-lg shadow-gray-900/10 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:hover:scale-100"
                                            >
                                                {savingPassword ? (
                                                    <Loader className="animate-spin w-4 h-4" />
                                                ) : (
                                                    <Save className="w-4 h-4" />
                                                )}
                                                Update Password
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DoctorProfile;
