import { useState, useContext } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import {
    LayoutDashboard,
    Users,
    LogOut,
    Menu,
    X,
    Stethoscope,
    User,


} from 'lucide-react';


const DoctorLayout = () => {
    const { logout, user } = useContext(AuthContext);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const location = useLocation();

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

    const isActive = (path) => {
        return location.pathname === path ? 'bg-emerald-700 text-white shadow-md' : 'text-emerald-100 hover:bg-emerald-800 hover:text-white';
    };

    return (
        <div className="min-h-screen bg-gray-50 flex font-sans text-gray-800">
            {/* Mobile Sidebar Overlay */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-20 lg:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                ></div>
            )}

            {/* Sidebar Drawer */}
            <aside
                className={`fixed inset-y-0 left-0 z-30 w-64 bg-emerald-900 text-white transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 shadow-2xl ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                <div className="flex items-center justify-center h-20 border-b border-emerald-800 bg-emerald-950/50">
                    <div className="bg-white/10 p-2 rounded-lg mr-3">
                        <Stethoscope className="w-6 h-6 text-emerald-300" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold tracking-tight">MediCare</h1>
                        <span className="text-emerald-400 text-xs font-medium uppercase tracking-wider">Doctor Panel</span>
                    </div>
                </div>

                <div className="p-4 border-b border-emerald-800/50">
                    <div className="flex items-center gap-3 px-2">
                        <div className="w-10 h-10 rounded-full bg-emerald-800 flex items-center justify-center text-emerald-200 font-bold">
                            {user?.name?.charAt(0) || 'D'}
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
                            <p className="text-xs text-emerald-300 truncate">General Physician</p>
                        </div>
                    </div>
                </div>

                <nav className="p-4 space-y-2 mt-2">
                    <Link
                        to="/doctor/dashboard"
                        onClick={() => setIsSidebarOpen(false)}
                        className={`flex items-center w-full px-4 py-3 text-left rounded-lg transition-colors ${isActive('/doctor/dashboard')}`}
                    >
                        <LayoutDashboard className="w-5 h-5 mr-3" />
                        Dashboard
                    </Link>
                    <Link
                        to="/doctor/patients"
                        onClick={() => setIsSidebarOpen(false)}
                        className={`flex items-center w-full px-4 py-3 text-left rounded-lg transition-colors ${isActive('/doctor/patients')}`}
                    >
                        <Users className="w-5 h-5 mr-3" />
                        Patient Management
                    </Link>
                    <Link
                        to="/doctor/profile"
                        onClick={() => setIsSidebarOpen(false)}
                        className={`flex items-center w-full px-4 py-3 text-left rounded-lg transition-colors ${isActive('/doctor/profile')}`}
                    >
                        <User className="w-5 h-5 mr-3" />
                        My Profile
                    </Link>

                </nav>

                <div className="absolute bottom-0 w-full p-4 border-t border-emerald-800 bg-emerald-950/30 flex flex-col gap-3">
                    <button
                        onClick={logout}
                        className="flex items-center w-full px-4 py-3 text-red-300 hover:text-white hover:bg-red-500/20 rounded-lg transition-colors"
                    >
                        <LogOut className="w-5 h-5 mr-3" />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
                {/* Mobile Header */}
                <header className="bg-white shadow-sm lg:hidden flex items-center justify-between p-4 px-6 sticky top-0 z-10">
                    <h2 className="text-lg font-bold text-gray-800">
                        {location.pathname.includes('patients') ? 'Patients' : 'Overview'}
                    </h2>
                    <button
                        onClick={toggleSidebar}
                        className="p-2 rounded-md text-gray-600 hover:bg-gray-100"
                    >
                        {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </header>

                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50/50 p-4 sm:p-6 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default DoctorLayout;
