import { useState, useEffect } from 'react';
import axios from '../api/axios';

const AdminPatientList = () => {
    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(false);

    // Filter & Pagination State
    const [search, setSearch] = useState('');
    const [selectedDoctor, setSelectedDoctor] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    // History Modal State
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [patientHistory, setPatientHistory] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [selectedPatientForHistory, setSelectedPatientForHistory] = useState(null);

    // Fetch Doctors for Dropdown
    useEffect(() => {
        const fetchDoctors = async () => {
            try {
                const { data } = await axios.get('/admin/doctors');
                // Filter out pending or rejected doctors for the dropdown
                const approvedDoctors = data.filter(doc => doc.status === 'approved' || (doc.isActive && !doc.status));
                setDoctors(approvedDoctors);
            } catch (error) {
                console.error("Error fetching doctors", error);
            }
        };
        fetchDoctors();
    }, []);

    // Fetch Patients on change
    useEffect(() => {
        // Debounce search
        const timer = setTimeout(() => {
            fetchPatients();
        }, 500);
        return () => clearTimeout(timer);
    }, [page, search, selectedDoctor]);

    const fetchPatients = async () => {
        setLoading(true);
        try {
            const { data } = await axios.get(`/admin/patients`, {
                params: {
                    page,
                    limit: 10,
                    search,
                    doctorId: selectedDoctor
                }
            });
            setPatients(data.patients);
            setTotalPages(data.pages);
        } catch (error) {
            console.error("Error fetching patients", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearchChange = (e) => {
        setSearch(e.target.value);
        setPage(1); // Reset to page 1 on search
    };

    const handleDoctorChange = (e) => {
        setSelectedDoctor(e.target.value);
        setPage(1); // Reset to page 1 on filter
    };

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setPage(newPage);
        }
    };

    const handleViewHistory = async (patient) => {
        setSelectedPatientForHistory(patient);
        setShowHistoryModal(true);
        setHistoryLoading(true);
        try {
            const { data } = await axios.get(`/admin/patients/${patient._id}/history`);
            setPatientHistory(data);
        } catch (error) {
            console.error("Error fetching history", error);
        } finally {
            setHistoryLoading(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-indigo-100 min-h-[600px]">
            <h2 className="text-xl font-bold text-indigo-900 mb-6 flex items-center">
                <span className="bg-indigo-100 text-indigo-600 p-2 rounded-lg mr-3">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                </span>
                All Patients Repository
            </h2>

            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4 mb-6 bg-indigo-50/50 p-4 rounded-xl border border-indigo-100">
                <div className="flex-1">
                    <input
                        type="text"
                        placeholder="Search by Name or Mobile..."
                        className="w-full p-3 border border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        value={search}
                        onChange={handleSearchChange}
                    />
                </div>
                <div className="md:w-64">
                    <select
                        className="w-full p-3 border border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                        value={selectedDoctor}
                        onChange={handleDoctorChange}
                    >
                        <option value="">All Doctors</option>
                        {doctors.map(doc => (
                            <option key={doc._id} value={doc._id}>{doc.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm mb-6">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Patient Name</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Details</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Assigned Doctor</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Registered On</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">History</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {loading ? (
                            <tr>
                                <td colSpan="4" className="p-8 text-center text-indigo-500 font-medium animate-pulse">Loading data...</td>
                            </tr>
                        ) : patients.length > 0 ? (
                            patients.map(p => (
                                <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-bold text-gray-900">{p.name}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {p.gender}, {p.age}y <br />
                                        <span className="text-xs text-gray-400">{p.mobile}</span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-indigo-100 text-indigo-800">
                                            {p.doctorId?.name || 'Unknown'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {new Date(p.createdAt).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <button
                                            onClick={() => handleViewHistory(p)}
                                            className="text-indigo-600 hover:text-indigo-800 font-medium text-xs bg-indigo-50 px-3 py-1 rounded"
                                        >
                                            View History
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="4" className="p-8 text-center text-gray-400 italic">No patients found matching criteria.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="flex justify-between items-center border-t border-gray-100 pt-4">
                <span className="text-sm text-gray-500">
                    Page <span className="font-bold text-gray-800">{page}</span> of {totalPages}
                </span>
                <div className="flex gap-2">
                    <button
                        onClick={() => handlePageChange(page - 1)}
                        disabled={page === 1}
                        className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Previous
                    </button>
                    <button
                        onClick={() => handlePageChange(page + 1)}
                        disabled={page === totalPages}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Next
                    </button>
                </div>
            </div>


            {/* History Modal */}
            {showHistoryModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200 max-h-[80vh] flex flex-col">
                        <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center flex-shrink-0">
                            <div>
                                <h3 className="font-bold text-gray-800">Patient History</h3>
                                {selectedPatientForHistory && (
                                    <p className="text-xs text-gray-500">{selectedPatientForHistory.name} | {selectedPatientForHistory.mobile}</p>
                                )}
                            </div>
                            <button onClick={() => setShowHistoryModal(false)} className="text-gray-400 hover:text-gray-600">&times;</button>
                        </div>

                        <div className="p-0 overflow-y-auto flex-1">
                            {historyLoading ? (
                                <div className="flex justify-center items-center h-40">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                                </div>
                            ) : patientHistory.length > 0 ? (
                                <div className="divide-y divide-gray-100">
                                    {patientHistory.map((visit) => (
                                        <div key={visit._id} className="p-6 hover:bg-gray-50 transition-colors">
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-semibold text-gray-800">
                                                        {new Date(visit.visitDate).toLocaleDateString()}
                                                    </span>
                                                    <span className="text-xs text-gray-400">
                                                        {new Date(visit.visitDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                                                        Dr. {visit.doctorId?.name || 'Unknown'}
                                                    </span>
                                                </div>
                                                <div className="flex flex-col items-end">
                                                    <span className="font-bold text-gray-700">₹{visit.amount}</span>
                                                    <span className={`text-[10px] px-2 py-0.5 rounded-full mt-1 ${visit.paymentMode === 'UPI' ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700'}`}>
                                                        {visit.paymentMode}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="mb-3">
                                                <h5 className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Diagnosis / Notes</h5>
                                                <p className="text-sm text-gray-700 whitespace-pre-line">{visit.description}</p>
                                            </div>

                                            {visit.medicines && visit.medicines.length > 0 && (
                                                <div className="bg-indigo-50/50 rounded-lg p-3">
                                                    <h5 className="text-xs font-bold text-indigo-700 uppercase tracking-wide mb-2">Prescription</h5>
                                                    <ul className="text-sm space-y-1">
                                                        {visit.medicines.map((med, idx) => (
                                                            <li key={idx} className="flex justify-between text-gray-700">
                                                                <span>{med.name}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center h-40 text-gray-400">
                                    <p>No appointment history found.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )
            }
        </div>
    );
};

export default AdminPatientList;
