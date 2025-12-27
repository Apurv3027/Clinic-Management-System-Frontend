import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../api/axios';
import AuthContext from '../context/AuthContext';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
    Users,
    Activity,
    DollarSign,
    TrendingUp,
    Clock,
    UserPlus
} from 'lucide-react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart, Pie, Cell, Legend
} from 'recharts';

const DoctorDashboard = () => {
    const { user } = useContext(AuthContext);
    const [stats, setStats] = useState({
        totalPatients: 0,
        todaysPatients: 0,
        todaysEarnings: 0,
        monthlyEarnings: 0,
        last7DaysStats: [],
        recentVisits: [],
        paymentModeStats: [] // { name: 'Cash', value: 10 }
    });
    const [loading, setLoading] = useState(true);

    const navigate = useNavigate();

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const { data } = await axios.get('/doctor/dashboard');
                setStats(data);
                setLoading(false);
            } catch (error) {
                console.error(error);
                toast.error("Failed to load dashboard data");
                setLoading(false);
            }
        };

        fetchStats();
        const interval = setInterval(fetchStats, 5000); // Real-time updates

        return () => clearInterval(interval);
    }, []);

    const greeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good Morning';
        if (hour < 18) return 'Good Afternoon';
        return 'Good Evening';
    };

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="space-y-8">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">{greeting()}, Dr. {user?.name?.split(' ')[0]}</h1>
                    <p className="text-slate-500 mt-1">Here's what's happening with your patients today.</p>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={() => navigate('/doctor/report')} className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm">
                        View Detailed Report
                    </button>
                    <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium flex items-center gap-2">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                        Online
                    </span>
                    <span className="text-sm text-slate-400">{new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Patients"
                    value={stats.totalPatients}
                    icon={UserPlus}
                    color="text-emerald-600"
                    bg="bg-emerald-50"
                    trend="Total registered"
                />
                <StatCard
                    title="Today's Appointments"
                    value={stats.todaysPatients}
                    icon={Users}
                    color="text-blue-600"
                    bg="bg-blue-50"
                    trend="Visits today"
                />
                <StatCard
                    title="Today's Earnings"
                    value={`₹ ${stats.todaysEarnings?.toLocaleString()}`}
                    icon={DollarSign}
                    color="text-amber-600"
                    bg="bg-amber-50"
                    trend="Daily revenue"
                />
                <StatCard
                    title="Monthly Earnings"
                    value={`₹ ${stats.monthlyEarnings?.toLocaleString()}`}
                    icon={TrendingUp}
                    color="text-purple-600"
                    bg="bg-purple-50"
                    trend="Current month"
                />
            </div>

            {/* Content Grid: Charts & Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Chart (Main) */}
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                            <Activity className="w-5 h-5 text-emerald-500" />
                            Patient Visits Overview
                        </h2>
                        <select className="text-sm border-gray-200 rounded-lg text-slate-500 bg-gray-50 focus:ring-emerald-500 focus:border-emerald-500">
                            <option>Last 7 Days</option>
                        </select>
                    </div>
                    <div className="h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={stats.last7DaysStats}>
                                <defs>
                                    <linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    cursor={{ stroke: '#10b981', strokeWidth: 1, strokeDasharray: '4 4' }}
                                />
                                <Area type="monotone" dataKey="count" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorVisits)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Middle Column: Payment Distribution (Pie Chart) */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                        <DollarSign className="w-5 h-5 text-purple-500" />
                        Payment Modes
                    </h2>
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={stats.paymentModeStats}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {stats.paymentModeStats?.map((entry, index) => {
                                        const colors = { 'Cash': '#10b981', 'UPI': '#3b82f6' };
                                        return <Cell key={`cell-${index}`} fill={colors[entry.name] || '#94a3b8'} />;
                                    })}
                                </Pie>
                                <Tooltip />
                                <Legend verticalAlign="bottom" height={36} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

            </div>

            {/* Recent Activity Section */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                        <Clock className="w-5 h-5 text-blue-500" />
                        Recent Activity
                    </h2>
                    <button className="text-sm text-blue-600 font-medium hover:underline">View All</button>
                </div>
                <div className="space-y-4">
                    {stats.recentVisits?.length > 0 ? (
                        stats.recentVisits.slice(0, 5).map((visit, index) => (
                            <div key={index} className="flex items-start gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                                <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold shrink-0">
                                    {visit.patientId?.name?.charAt(0) || 'P'}
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-slate-800">{visit.patientId?.name || 'Unknown Patient'}</p>
                                    <p className="text-xs text-slate-500 line-clamp-1">{visit.description || 'Routine Checkup'}</p>
                                    <p className="text-xs text-slate-400 mt-1">{new Date(visit.visitDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                </div>
                                <div className="ml-auto text-right">
                                    <div className="text-sm font-medium text-slate-900">₹{visit.amount}</div>
                                    <div className="text-xs text-slate-400 font-medium px-2 py-0.5 bg-slate-100 rounded-full inline-block mt-1">
                                        {visit.paymentMode || 'Cash'}
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="text-sm text-slate-500 text-center py-4">No recent activity.</p>
                    )}
                </div>
            </div>
        </motion.div >
    );
};

// Helper Component for Stats
const StatCard = ({ title, value, icon: Icon, color, bg, trend }) => (
    <motion.div
        whileHover={{ scale: 1.05 }}
        className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 group"
    >
        <div className="flex justify-between items-start">
            <div>
                <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
                <h3 className="text-3xl font-bold text-slate-800 group-hover:scale-105 transition-transform origin-left">{value}</h3>
            </div>
            <div className={`p-3 rounded-xl ${bg} ${color} group-hover:rotate-12 transition-transform`}>
                <Icon className="w-6 h-6" />
            </div>
        </div>
        <div className="mt-4 flex items-center text-xs">
            <span className="text-slate-400 font-medium">{trend}</span>
        </div>
    </motion.div>
);

export default DoctorDashboard;
