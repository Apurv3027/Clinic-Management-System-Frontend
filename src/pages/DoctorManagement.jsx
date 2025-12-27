import { useState, useEffect } from 'react';
import axios from '../api/axios';
import { useNavigate } from 'react-router-dom';

const DoctorManagement = () => {
    const navigate = useNavigate();
    const [doctors, setDoctors] = useState([]);
    const [filteredDoctors, setFilteredDoctors] = useState([]);
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');

    // Form state
    const [message, setMessage] = useState('');
    const [loadingDoctorId, setLoadingDoctorId] = useState(null);

    // Delete Confirmation Modal State
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [doctorToDelete, setDoctorToDelete] = useState(null);

    useEffect(() => {
        fetchDoctors();
    }, []);

    useEffect(() => {
        filterData();
    }, [search, filterStatus, doctors]);

    const fetchDoctors = async () => {
        try {
            const { data } = await axios.get('/admin/doctors');
            setDoctors(data);
            setFilteredDoctors(data);
        } catch (error) {
            console.error("Error fetching doctors", error);
        }
    };

    const filterData = () => {
        let result = doctors;
        if (search) {
            const lowerSearch = search.toLowerCase();
            result = result.filter(doc =>
                doc.name.toLowerCase().includes(lowerSearch) ||
                doc.email.toLowerCase().includes(lowerSearch) ||
                doc.mobile.toLowerCase().includes(lowerSearch)
            );
        }
        if (filterStatus === 'pending') {
            result = result.filter(doc => doc.status === 'pending');
        } else if (filterStatus === 'active') {
            result = result.filter(doc => doc.isActive && doc.status !== 'pending');
        } else if (filterStatus === 'inactive') {
            result = result.filter(doc => !doc.isActive && doc.status !== 'pending');
        }
        setFilteredDoctors(result);
    };

    const handleUpdateStatus = async (id, status) => {
        setLoadingDoctorId(id);
        try {
            await axios.put(`/admin/doctors/${id}/status`, { status });
            let msg = '';
            if (status === 'approved') msg = 'Doctor activated successfully!';
            else if (status === 'rejected') msg = 'Doctor rejected!';
            else if (status === 'inactive') msg = 'Doctor deactivated successfully!';

            setMessage(msg);
            fetchDoctors();
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            setMessage(error.response?.data?.message || 'Error updating status');
            setTimeout(() => setMessage(''), 3000);
        } finally {
            setLoadingDoctorId(null);
        }
    }



    const confirmDeleteDoctor = (id) => {
        setDoctorToDelete(id);
        setShowDeleteModal(true);
    };

    const executeDelete = async () => {
        if (!doctorToDelete) return;
        try {
            await axios.delete(`/admin/doctors/${doctorToDelete}`);
            setMessage('Doctor and all associated data deleted successfully');
            fetchDoctors();
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            setMessage('Error deleting doctor');
            setTimeout(() => setMessage(''), 3000);
        } finally {
            setShowDeleteModal(false);
            setDoctorToDelete(null);
        }
    };

    const handleViewReport = (doctor) => {
        navigate(`/admin/doctor-report/${doctor._id}`);
    };

    return (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-indigo-100">
            <h2 className="text-xl font-bold text-indigo-900 mb-6 flex items-center">
                <span className="bg-indigo-100 text-indigo-600 p-2 rounded-lg mr-3">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                </span>
                Doctor Staff Management
            </h2>

            {message && (
                <div className={`mb-6 p-4 rounded-lg text-sm font-medium ${message.includes('Error') ? 'bg-red-50 text-red-700 border border-red-100' : 'bg-green-50 text-green-700 border border-green-100'}`}>
                    {message}
                </div>
            )}



            {/* Search & Statistics */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                <div className="relative w-full md:w-96">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                    </div>
                    <input type="text" placeholder="Search doctors..." className="pl-10 w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500" value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
                <div className="w-full md:w-48">
                    <select className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                        <option value="all">All Doctors</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="pending">Pending Applications</option>
                    </select>
                </div>
                <div className="text-sm text-gray-500 font-medium bg-gray-50 px-3 py-1.5 rounded-md border border-gray-200">
                    Total Doctors: <span className="text-indigo-600 font-bold">{filteredDoctors.length}</span>
                </div>
            </div>

            {/* Doctor List Table */}
            <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Name</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Email</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {filteredDoctors.map(doc => (
                            <tr key={doc._id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{doc.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{doc.email}</td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${doc.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : doc.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                        {doc.status === 'pending' ? 'Pending' : (doc.isActive ? 'Active' : 'Inactive')}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm flex gap-2">
                                    {/* View Report Button */}
                                    {doc.status === 'approved' && (
                                        <button onClick={() => handleViewReport(doc)} className="text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1 rounded text-xs transition-colors font-medium border border-indigo-200">
                                            View Report
                                        </button>
                                    )}
                                    {doc.status === 'pending' ? (
                                        <>
                                            <button
                                                onClick={() => handleUpdateStatus(doc._id, 'approved')}
                                                disabled={loadingDoctorId === doc._id}
                                                className="text-white bg-green-500 hover:bg-green-600 px-3 py-1 rounded text-xs transition-colors flex items-center gap-1 disabled:opacity-50"
                                            >
                                                {loadingDoctorId === doc._id ? (
                                                    <svg className="animate-spin h-3 w-3 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                    </svg>
                                                ) : null}
                                                Approve
                                            </button>
                                            <button
                                                onClick={() => handleUpdateStatus(doc._id, 'rejected')}
                                                disabled={loadingDoctorId === doc._id}
                                                className="text-white bg-red-500 hover:bg-red-600 px-3 py-1 rounded text-xs transition-colors flex items-center gap-1 disabled:opacity-50"
                                            >
                                                {loadingDoctorId === doc._id ? (
                                                    <svg className="animate-spin h-3 w-3 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                    </svg>
                                                ) : null}
                                                Reject
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            {doc.isActive ? (
                                                <button
                                                    onClick={() => handleUpdateStatus(doc._id, 'inactive')}
                                                    disabled={loadingDoctorId === doc._id}
                                                    className="text-white bg-orange-400 hover:bg-orange-500 px-3 py-1 rounded text-xs transition-colors flex items-center gap-1 disabled:opacity-50"
                                                >
                                                    {loadingDoctorId === doc._id ? (
                                                        <svg className="animate-spin h-3 w-3 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                        </svg>
                                                    ) : null}
                                                    Deactivate
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={() => handleUpdateStatus(doc._id, 'approved')}
                                                    disabled={loadingDoctorId === doc._id}
                                                    className="text-white bg-green-500 hover:bg-green-600 px-3 py-1 rounded text-xs transition-colors flex items-center gap-1 disabled:opacity-50"
                                                >
                                                    {loadingDoctorId === doc._id ? (
                                                        <svg className="animate-spin h-3 w-3 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                        </svg>
                                                    ) : null}
                                                    Activate
                                                </button>
                                            )}
                                            <button onClick={() => confirmDeleteDoctor(doc._id)} className="text-white bg-red-400 hover:bg-red-500 px-3 py-1 rounded text-xs transition-colors ml-2">Remove</button>
                                        </>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Delete Modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 text-center">
                        <h3 className="text-xl font-bold text-gray-900 mb-2">Delete Doctor?</h3>
                        <p className="text-gray-500 mb-6">Warning: All associated patients and medical records will be deleted.</p>
                        <div className="flex justify-center gap-3">
                            <button onClick={() => setShowDeleteModal(false)} className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg">Cancel</button>
                            <button onClick={executeDelete} className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg">Yes, Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DoctorManagement;
