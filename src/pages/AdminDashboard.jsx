import { useContext, useEffect, useState } from 'react';
import AuthContext from '../context/AuthContext';
import axios from '../api/axios';
import DoctorManagement from './DoctorManagement';
import AdminPatientList from './AdminPatientList';
import SkeletonCard from '../components/SkeletonCard';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, Label } from 'recharts';


const AdminDashboard = () => {
    const { logout } = useContext(AuthContext);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ totalDoctors: 0, totalPatients: 0, totalEarnings: 0 });
    const [approvedPendingStats, setApprovedPendingStats] = useState({ approved: 0, pending: 0 });
    const [graphData, setGraphData] = useState([]);
    const [doctorStatusData, setDoctorStatusData] = useState([]); // New state for Pie Chart
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' or 'doctors'

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const { data } = await axios.get('/admin/dashboard');

                // Update Overview Stats
                if (data.stats) {
                    setStats(data.stats);
                }

                // Update Graph Data
                if (data.graphData) {
                    setGraphData(data.graphData);
                }

                // Update Status Counts & Pie Chart
                if (data.statusCounts) {
                    setApprovedPendingStats({
                        approved: data.statusCounts.approved,
                        pending: data.statusCounts.pending
                    });

                    setDoctorStatusData([
                        { name: 'Approved', value: data.statusCounts.approved },
                        { name: 'Pending', value: data.statusCounts.pending },
                        { name: 'Inactive', value: data.statusCounts.inactive }
                    ]);
                }

            } catch (error) {
                console.error("Error fetching admin dashboard data", error);
            } finally {
                setLoading(false);
            }
        };

        // Initial Fetch
        fetchDashboardData();

        // Poll every 5 seconds for real-time updates
        const intervalId = setInterval(fetchDashboardData, 5000);

        return () => clearInterval(intervalId);
    }, []);

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

    return (
        <div className="min-h-screen bg-gray-50 font-sans flex text-gray-800">
            {/* Mobile Sidebar Overlay */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-20 lg:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                ></div>
            )}

            {/* Sidebar Drawer */}
            <aside
                className={`fixed inset-y-0 left-0 z-30 w-64 bg-indigo-900 text-white transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 shadow-2xl ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                <div className="flex items-center justify-center h-20 border-b border-indigo-800 bg-indigo-950/50">
                    <div className="bg-white/10 p-2 rounded-lg mr-3">
                        <svg className="w-6 h-6 text-indigo-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight">Admin Panel</h1>
                </div>

                <nav className="p-4 space-y-2 mt-4">
                    <button
                        onClick={() => { setActiveTab('dashboard'); setIsSidebarOpen(false); }}
                        className={`flex items-center w-full px-4 py-3 text-left rounded-lg transition-colors ${activeTab === 'dashboard' ? 'bg-indigo-700 text-white shadow-md' : 'text-indigo-300 hover:bg-indigo-800 hover:text-white'}`}
                    >
                        <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>
                        Dashboard
                    </button>
                    <button
                        onClick={() => { setActiveTab('doctors'); setIsSidebarOpen(false); }}
                        className={`flex items-center w-full px-4 py-3 text-left rounded-lg transition-colors ${activeTab === 'doctors' ? 'bg-indigo-700 text-white shadow-md' : 'text-indigo-300 hover:bg-indigo-800 hover:text-white'}`}
                    >
                        <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                        Doctors Management
                    </button>
                    <button
                        onClick={() => { setActiveTab('patients'); setIsSidebarOpen(false); }}
                        className={`flex items-center w-full px-4 py-3 text-left rounded-lg transition-colors ${activeTab === 'patients' ? 'bg-indigo-700 text-white shadow-md' : 'text-indigo-300 hover:bg-indigo-800 hover:text-white'}`}
                    >
                        <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                        All Patients
                    </button>
                </nav>

                <div className="absolute bottom-0 w-full p-4 border-t border-indigo-800 bg-indigo-950/30 flex flex-col gap-3">
                    <button
                        onClick={logout}
                        className="flex items-center w-full px-4 py-3 text-red-300 hover:text-white hover:bg-red-500/20 rounded-lg transition-colors"
                    >
                        <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
                {/* Mobile Header */}
                <header className="bg-white shadow-sm lg:hidden flex items-center justify-between p-4 px-6">
                    <h2 className="text-lg font-bold text-gray-800">
                        {activeTab === 'dashboard' ? 'Overview' : 'Doctor List'}
                    </h2>
                    <button
                        onClick={toggleSidebar}
                        className="p-2 rounded-md text-gray-600 hover:bg-gray-100"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
                    </button>
                </header>

                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6 lg:p-10">

                    {activeTab === 'dashboard' && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                            {/* Dashboard Stats */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                                {loading ? (
                                    Array(4).fill(0).map((_, i) => <SkeletonCard key={i} />)
                                ) : (
                                    <>
                                        {/* Total Doctors */}
                                        <motion.div whileHover={{ scale: 1.05 }} className="bg-white p-6 rounded-2xl shadow-sm border border-indigo-100 relative overflow-hidden">
                                            <div className="absolute top-0 right-0 p-4 opacity-10">
                                                <svg className="w-16 h-16 text-indigo-600" fill="currentColor" viewBox="0 0 20 20"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z"></path></svg>
                                            </div>
                                            <h3 className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Total Doctors</h3>
                                            <p className="text-2xl font-extrabold text-gray-800 mt-2">{stats.totalDoctors}</p>
                                        </motion.div>

                                        {/* Approved Doctors */}
                                        <motion.div whileHover={{ scale: 1.05 }} className="bg-white p-6 rounded-2xl shadow-sm border border-indigo-100 relative overflow-hidden">
                                            <div className="absolute top-0 right-0 p-4 opacity-10">
                                                <svg className="w-16 h-16 text-blue-600" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path></svg>
                                            </div>
                                            <h3 className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Approved Doctors</h3>
                                            <p className="text-2xl font-extrabold text-gray-800 mt-2">{approvedPendingStats.approved}</p>
                                        </motion.div>

                                        {/* Pending Requests */}
                                        <motion.div whileHover={{ scale: 1.05 }} className="bg-white p-6 rounded-2xl shadow-sm border border-indigo-100 relative overflow-hidden">
                                            <div className="absolute top-0 right-0 p-4 opacity-10">
                                                <svg className="w-16 h-16 text-yellow-600" fill="currentColor" viewBox="0 0 20 20"><path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z"></path></svg>
                                            </div>
                                            <h3 className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Pending Requests</h3>
                                            <p className="text-2xl font-extrabold text-gray-800 mt-2">{approvedPendingStats.pending}</p>
                                        </motion.div>

                                        {/* Total Patients */}
                                        <motion.div whileHover={{ scale: 1.05 }} className="bg-white p-6 rounded-2xl shadow-sm border border-indigo-100 relative overflow-hidden">
                                            <div className="absolute top-0 right-0 p-4 opacity-10">
                                                <svg className="w-16 h-16 text-green-600" fill="currentColor" viewBox="0 0 20 20"><path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z"></path></svg>
                                            </div>
                                            <h3 className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Total Patients</h3>
                                            <p className="text-2xl font-extrabold text-gray-800 mt-2">{stats.totalPatients}</p>
                                        </motion.div>

                                    </>
                                )}
                            </div>

                            {/* Status Distribution Chart */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
                                <div className="bg-white p-6 rounded-2xl shadow-sm border border-indigo-50 md:col-span-1">
                                    <h3 className="text-lg font-bold mb-6 text-gray-700">Application Status</h3>
                                    <div className="h-64">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={doctorStatusData.filter(item => item.value > 0)}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={60}
                                                    outerRadius={80}
                                                    paddingAngle={5}
                                                    dataKey="value"
                                                    cornerRadius={5}
                                                    label={({ cx, cy, midAngle, innerRadius, outerRadius, value, index }) => {
                                                        const RADIAN = Math.PI / 180;
                                                        const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                                                        const x = cx + radius * Math.cos(-midAngle * RADIAN);
                                                        const y = cy + radius * Math.sin(-midAngle * RADIAN);

                                                        return (
                                                            <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontWeight="bold">
                                                                {value}
                                                            </text>
                                                        );
                                                    }}
                                                    labelLine={false}
                                                    isAnimationActive={false}
                                                    activeIndex={-1}
                                                >
                                                    {doctorStatusData.filter(item => item.value > 0).map((entry, index) => {
                                                        let color;
                                                        switch (entry.name) {
                                                            case 'Approved': color = '#10b981'; break;
                                                            case 'Pending': color = '#f59e0b'; break;
                                                            case 'Inactive': color = '#ef4444'; break;
                                                            default: color = '#8884d8';
                                                        }
                                                        return <Cell key={`cell-${index}`} fill={color} />;
                                                    })}
                                                    <Label
                                                        value={doctorStatusData.reduce((acc, curr) => acc + curr.value, 0)}
                                                        position="center"
                                                        className="text-2xl font-bold fill-gray-700"
                                                    />
                                                </Pie>

                                                <Legend verticalAlign="bottom" height={36} iconType="circle" />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                                <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 p-8 rounded-2xl shadow-lg text-white md:col-span-2 flex flex-col justify-center">
                                    <h3 className="text-2xl font-bold mb-4">Clinic Staffing Insight</h3>
                                    <p className="text-indigo-100 mb-6 text-lg">
                                        Keep your team growing by reviewing new candidates quickly.
                                    </p>
                                    <button onClick={() => setActiveTab('doctors')} className="bg-white/20 hover:bg-white/30 text-white w-fit px-6 py-3 rounded-lg font-medium transition-colors backdrop-blur-sm border border-white/30">
                                        Review Applications
                                    </button>
                                </div>
                            </div>

                            {/* Charts Section */}
                            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mb-10">
                                <div className="bg-white p-6 rounded-2xl shadow-sm border border-indigo-50">
                                    <h3 className="text-lg font-bold mb-6 text-gray-700">Patients Overview (Top 3)</h3>
                                    <div className="h-80">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={[...graphData].sort((a, b) => b.Patients - a.Patients).slice(0, 3)}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                                                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                                                <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                                                <Bar dataKey="Patients" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={30} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                <div className="bg-white p-6 rounded-2xl shadow-sm border border-indigo-50">
                                    <h3 className="text-lg font-bold mb-6 text-gray-700">Financial Overview (Top 3)</h3>
                                    <div className="h-80">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={[...graphData].sort((a, b) => b.Earnings - a.Earnings).slice(0, 3)}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                                                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value}`} />
                                                <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} formatter={(value) => [`₹${value}`, 'Earnings']} />
                                                <Bar dataKey="Earnings" fill="#10b981" radius={[4, 4, 0, 0]} barSize={30} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {activeTab === 'doctors' && (
                        <div className="animate-fade-in-up">
                            <DoctorManagement />
                        </div>
                    )}

                    {activeTab === 'patients' && (
                        <div className="animate-fade-in-up">
                            <AdminPatientList />
                        </div>
                    )}

                </main>
            </div>
        </div>
    );
};

export default AdminDashboard;
