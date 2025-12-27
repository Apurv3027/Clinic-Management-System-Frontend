import { useState, useEffect, useRef, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../api/axios';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas-pro';
import AuthContext from '../context/AuthContext';

const DoctorOwnReportPage = () => {
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const [stats, setStats] = useState(null);
    const [doctor, setDoctor] = useState(null);
    const [loading, setLoading] = useState(true);
    const reportRef = useRef();

    useEffect(() => {
        const fetchReportData = async () => {
            try {
                // Fetch Profile and Dashboard Stats in parallel
                const [profileRes, statsRes] = await Promise.all([
                    axios.get('/doctor/profile'),
                    axios.get('/doctor/dashboard')
                ]);

                setDoctor(profileRes.data);

                const dashData = statsRes.data;
                // Map dashboard data to the format expected by the report UI
                const formattedStats = {
                    totalPatients: dashData.totalPatients,
                    totalEarnings: dashData.totalEarnings,
                    monthlyEarnings: dashData.stats.monthlyEarnings,
                    yearlyEarnings: dashData.stats.yearlyEarnings,
                    paymentModeStats: dashData.stats.paymentModeStats,
                    monthlyPaymentMode: dashData.stats.monthlyPaymentMode
                };
                setStats(formattedStats);

            } catch (error) {
                console.error("Error fetching report stats", error);
            } finally {
                setLoading(false);
            }
        };

        fetchReportData();
    }, []);

    const generatePDF = async () => {
        const input = reportRef.current;
        if (!input) return;

        try {
            // Optimization: Reduced scale to 1.5
            const canvas = await html2canvas(input, { scale: 1.5, useCORS: true, logging: false });
            // Optimization: JPEG 0.75
            const imgData = canvas.toDataURL('image/jpeg', 0.75);

            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const imgWidth = canvas.width;
            const imgHeight = canvas.height;
            const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
            const imgX = (pdfWidth - imgWidth * ratio) / 2;
            const imgY = 10;

            pdf.addImage(imgData, 'JPEG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
            pdf.save(`My_Report_${new Date().toISOString().split('T')[0]}.pdf`);
        } catch (error) {
            console.error("Error generating PDF", error);
            alert(`Failed to generate PDF: ${error.message}`);
        }
    };

    // Prepare Chart Data
    const prepareMonthlyData = () => {
        if (!stats?.monthlyEarnings) return [];
        return Object.entries(stats.monthlyEarnings).map(([key, value]) => ({
            name: key, // YYYY-MM
            Earnings: value,
            Cash: stats.monthlyPaymentMode[key]?.Cash || 0,
            UPI: stats.monthlyPaymentMode[key]?.UPI || 0
        })).sort((a, b) => a.name.localeCompare(b.name)).slice(-6); // Last 6 months
    };

    const prepareYearlyData = () => {
        if (!stats?.monthlyEarnings) return [];
        const currentYear = new Date().getFullYear().toString();
        // Filter for current year only and map to proper format
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

        // Initialize all months with 0
        const yearData = months.map((m, i) => {
            const monthNum = String(i + 1).padStart(2, '0');
            const key = `${currentYear}-${monthNum}`;
            return {
                month: m,
                Earnings: stats.monthlyEarnings[key] || 0
            };
        });

        return yearData;
    };

    const preparePieData = () => {
        if (!stats?.paymentModeStats) return [];
        return [
            { name: 'Cash', value: stats.paymentModeStats.Cash },
            { name: 'UPI', value: stats.paymentModeStats.UPI }
        ].filter(d => d.value > 0);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex justify-center items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
            </div>
        );
    }

    if (!doctor || !stats) {
        return (
            <div className="min-h-screen bg-gray-50 flex justify-center items-center flex-col gap-4">
                <h2 className="text-xl font-bold text-gray-700">Could not load report data.</h2>
                <button onClick={() => navigate('/doctor/dashboard')} className="text-emerald-600 hover:underline">Back</button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6 md:p-10 font-sans">
            {/* Navigation Header */}
            <div className="max-w-7xl mx-auto mb-6 flex justify-between items-center">
                <button
                    onClick={() => navigate('/doctor/dashboard')}
                    className="flex items-center text-gray-600 hover:text-emerald-600 transition-colors bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-100"
                >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
                    Back
                </button>
                <div className="flex gap-3">
                    <button onClick={generatePDF} className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200 font-medium">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                        Download Report
                    </button>
                </div>
            </div>

            {/* Main Report Content */}
            <div className="max-w-7xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100" ref={reportRef}>
                {/* Header Banner */}
                <div className="bg-gradient-to-r from-emerald-800 to-teal-700 p-8 md:p-12 text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-12 opacity-5">
                        <svg className="w-64 h-64 text-white" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd"></path></svg>
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold mb-2 relative z-10">{doctor.name}</h1>
                    <p className="text-emerald-100 text-lg relative z-10">{doctor.email} • {doctor.mobile}</p>
                    <div className="mt-6 flex flex-wrap gap-4 relative z-10">
                        <span className="bg-white/10 backdrop-blur-md px-4 py-1.5 rounded-full text-sm font-medium border border-white/20">
                            Status: {doctor.status || 'Active'}
                        </span>
                        <span className="bg-white/10 backdrop-blur-md px-4 py-1.5 rounded-full text-sm font-medium border border-white/20">
                            Report Generated: {new Date().toLocaleDateString()}
                        </span>
                    </div>
                </div>

                <div className="p-8 md:p-12 space-y-12">
                    {/* Key Metrics Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="bg-emerald-50/50 p-6 rounded-2xl border border-emerald-100 hover:shadow-md transition-shadow">
                            <p className="text-xs text-emerald-500 uppercase font-bold tracking-wider mb-2">Total Patients</p>
                            <p className="text-4xl font-black text-emerald-900">{stats.totalPatients}</p>
                        </div>
                        <div className="bg-amber-50/50 p-6 rounded-2xl border border-amber-100 hover:shadow-md transition-shadow">
                            <p className="text-xs text-amber-500 uppercase font-bold tracking-wider mb-2">Total Earnings</p>
                            <p className="text-4xl font-black text-amber-700">₹ {stats.totalEarnings.toLocaleString()}</p>
                        </div>
                        <div className="bg-emerald-50/50 p-6 rounded-2xl border border-emerald-100 hover:shadow-md transition-shadow">
                            <p className="text-xs text-emerald-500 uppercase font-bold tracking-wider mb-2">Cash Collection</p>
                            <p className="text-4xl font-black text-emerald-700">₹ {stats.paymentModeStats.Cash.toLocaleString()}</p>
                        </div>
                        <div className="bg-blue-50/50 p-6 rounded-2xl border border-blue-100 hover:shadow-md transition-shadow">
                            <p className="text-xs text-blue-500 uppercase font-bold tracking-wider mb-2">UPI Collection</p>
                            <p className="text-4xl font-black text-blue-700">₹ {stats.paymentModeStats.UPI.toLocaleString()}</p>
                        </div>
                    </div>

                    {/* Yearly Performance Section */}
                    <div>
                        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
                            <div>
                                <h3 className="text-2xl font-bold text-gray-800">Yearly Performance ({new Date().getFullYear()})</h3>
                                <p className="text-gray-500 mt-1">Detailed month-wise earning breakdown</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-gray-500 uppercase font-semibold">Total for {new Date().getFullYear()}</p>
                                <p className="text-3xl font-extrabold text-emerald-600">₹ {stats.yearlyEarnings[new Date().getFullYear()]?.toLocaleString() || 0}</p>
                            </div>
                        </div>

                        {/* Month-wise Earnings Chart */}
                        <div className="h-80 w-full bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={prepareYearlyData()} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorEarnings" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                    <XAxis
                                        dataKey="month"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#9ca3af', fontSize: 12 }}
                                        dy={10}
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#9ca3af', fontSize: 12 }}
                                        tickFormatter={(value) => `₹${value / 1000}k`}
                                    />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', padding: '12px' }}
                                        formatter={(value) => [`₹ ${value.toLocaleString()}`, 'Earnings']}
                                        cursor={{ stroke: '#10b981', strokeWidth: 1, strokeDasharray: '4 4' }}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="Earnings"
                                        stroke="#10b981"
                                        strokeWidth={3}
                                        fillOpacity={1}
                                        fill="url(#colorEarnings)"
                                        activeDot={{ r: 6, strokeWidth: 0, fill: '#059669' }}
                                        isAnimationActive={false}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Monthly Revenue Chart */}
                        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                            <h4 className="font-bold text-gray-800 text-lg mb-6">Monthly Revenue & Split</h4>
                            <div className="h-72">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={prepareMonthlyData()} barGap={4}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} dy={10} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} tickFormatter={(value) => `₹${value / 1000}k`} />
                                        <Tooltip
                                            cursor={{ fill: '#f9fafb' }}
                                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                                        />
                                        <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                                        <Bar dataKey="Cash" stackId="a" fill="#10b981" radius={[0, 0, 4, 4]} barSize={20} isAnimationActive={false} />
                                        <Bar dataKey="UPI" stackId="a" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={20} isAnimationActive={false} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Payment Preference Chart */}
                        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                            <h4 className="font-bold text-gray-800 text-lg mb-6">Payment Method Preference</h4>
                            <div className="h-72 flex items-center justify-center relative">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={preparePieData()}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={80}
                                            outerRadius={100}
                                            paddingAngle={5}
                                            dataKey="value"
                                            cornerRadius={8}
                                            isAnimationActive={false}
                                        >
                                            {preparePieData().map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.name === 'Cash' ? '#10b981' : '#3b82f6'} strokeWidth={0} />
                                            ))}
                                        </Pie>
                                        <Tooltip contentStyle={{ borderRadius: '8px', border: 'none' }} />
                                        <Legend verticalAlign="bottom" height={36} iconType="circle" />
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                    <div className="text-center">
                                        <p className="text-xs text-gray-400 font-semibold uppercase">Total</p>
                                        <p className="text-xl font-bold text-gray-800">
                                            {preparePieData().length > 0 ? "100%" : "0%"}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="text-center text-gray-300 text-sm pt-8 border-t border-gray-50">
                        Generated by Silver Stellar Clinic Management System
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DoctorOwnReportPage;
