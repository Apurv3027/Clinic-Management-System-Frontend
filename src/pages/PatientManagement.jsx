import { useState, useEffect } from 'react';
import axios from '../api/axios';
import { User, Phone, Calendar, Clock, Edit, FilePlus, ChevronRight, Search, Plus } from 'lucide-react';
import toast from 'react-hot-toast';

const PatientManagement = () => {
    const [activeTab, setActiveTab] = useState('patients'); // 'patients', 'checkin'
    const [patients, setPatients] = useState([]);
    const [filteredPatients, setFilteredPatients] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');

    // Visits (for history/checkin view context if needed, or just keep independent)
    const [visits, setVisits] = useState([]);

    // Form States
    // For Check-In / Add Visit
    const [profile, setProfile] = useState({
        name: '', mobile: '', address: '', age: '', gender: 'Male', image: ''
    });
    // For Edit/Add Patient Modal
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('add'); // 'add', 'edit'
    const [currentPatient, setCurrentPatient] = useState({
        name: '', mobile: '', address: '', age: '', gender: 'Male', image: ''
    });

    // Checkin Consultation Data
    const [consultation, setConsultation] = useState({
        description: '', amount: '', paymentMode: 'Cash'
    });
    const [medicines, setMedicines] = useState([
        { name: '' }
    ]);

    // History Modal State
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [patientHistory, setPatientHistory] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [selectedPatientForHistory, setSelectedPatientForHistory] = useState(null);

    const [suggestions, setSuggestions] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (activeTab === 'patients') {
            fetchPatients();
        } else {
            fetchVisits();
        }
    }, [activeTab]);

    useEffect(() => {
        if (searchQuery) {
            const lower = searchQuery.toLowerCase();
            const filtered = patients.filter(p =>
                p.name.toLowerCase().includes(lower) ||
                p.mobile.includes(searchQuery)
            );
            setFilteredPatients(filtered);
        } else {
            setFilteredPatients(patients);
        }
    }, [searchQuery, patients]);

    const fetchPatients = async () => {
        try {
            const { data } = await axios.get('/doctor/patients');
            setPatients(data);
            setFilteredPatients(data);
        } catch (error) {
            console.error("Error fetching patients", error);
        }
    };

    const fetchVisits = async () => {
        try {
            const { data } = await axios.get('/doctor/visits');
            setVisits(data);
        } catch (error) {
            console.error(error);
        }
    };

    // --- Tab 1: Patient List Actions ---

    const handleEditClick = (patient) => {
        setCurrentPatient({ ...patient, image: patient.image || '' });
        setModalMode('edit');
        setShowModal(true);
    };

    const handleAddClick = () => {
        setCurrentPatient({ name: '', mobile: '', address: '', age: '', gender: 'Male', image: '' });
        setModalMode('add');
        setShowModal(true);
    };

    const handleCheckInClick = (patient) => {
        setProfile({
            name: patient.name,
            mobile: patient.mobile,
            address: patient.address || '',
            age: patient.age,
            gender: patient.gender,
            image: patient.image || '' // Though checkin form might not use image visually yet
        });
        setActiveTab('checkin');
    };

    // --- Modal Logic (Add/Edit Patient) ---



    const handleSavePatient = async (e) => {
        e.preventDefault();

        // Name Validation
        if (currentPatient.name.trim().length < 2) {
            toast.error('Error: Name must be at least 2 characters long.');
            return;
        }

        // Age Validation
        const ageVal = parseInt(currentPatient.age, 10);
        if (isNaN(ageVal) || ageVal < 0 || ageVal > 100) {
            toast.error('Error: Please enter a valid age (0-100).');
            return;
        }

        // Mobile Validation
        const mobileRegex = /^[6-9]\d{9}$/;
        if (currentPatient.mobile && !mobileRegex.test(currentPatient.mobile)) {
            toast.error('Error: Invalid Indian Mobile Number. Must be 10 digits starting with 6-9.');
            return;
        }

        setLoading(true);
        try {
            if (modalMode === 'add') {
                await axios.post('/doctor/patients', currentPatient);
                toast.success('Patient added successfully!');
            } else {
                await axios.put(`/doctor/patients/${currentPatient._id}`, currentPatient);
                toast.success('Patient updated successfully!');
            }
            setShowModal(false);
            fetchPatients();
        } catch (error) {
            console.error(error);
            toast.error('Error saving patient.');
        } finally {
            setLoading(false);
        }
    };

    // HISTORY LOGIC
    const handleViewHistory = async (patient) => {
        setSelectedPatientForHistory(patient);
        setShowHistoryModal(true);
        setHistoryLoading(true);
        try {
            const { data } = await axios.get(`/doctor/patients/${patient._id}/history`);
            setPatientHistory(data);
        } catch (error) {
            console.error("Error fetching history", error);
            toast.error("Failed to load patient history.");
        } finally {
            setHistoryLoading(false);
        }
    };

    const handleMobileInput = (e, setter, currentState) => {
        const value = e.target.value;
        if (/^\d*$/.test(value)) {
            setter({ ...currentState, mobile: value });
        }
    };

    // --- Tab 2: Check-In Logic ---

    // Live search for Check-In
    useEffect(() => {
        if (activeTab === 'checkin' && (profile.name.length > 1 || profile.mobile.length > 2)) {
            const timer = setTimeout(async () => {
                try {
                    const keyword = profile.name || profile.mobile;
                    const { data } = await axios.get(`/doctor/search?keyword=${keyword}`);
                    setSuggestions(data);
                } catch (error) { console.error(error); }
            }, 400);
            return () => clearTimeout(timer);
        } else {
            setSuggestions([]);
        }
    }, [profile.name, profile.mobile, activeTab]);

    const selectSuggestion = (p) => {
        setProfile({
            name: p.name,
            mobile: p.mobile,
            address: p.address || '',
            age: p.age,
            gender: p.gender || 'Male',
            image: p.image || ''
        });
        setSuggestions([]);
    };

    const handleCheckInSubmit = async (e) => {
        e.preventDefault();

        // Age Validation (Check-in)
        const ageVal = parseInt(profile.age, 10);
        if (isNaN(ageVal) || ageVal < 0 || ageVal > 100) {
            toast.error('Error: Please enter a valid age (0-100).');
            return;
        }

        // Mobile Validation
        const mobileRegex = /^[6-9]\d{9}$/;
        if (profile.mobile && !mobileRegex.test(profile.mobile)) {
            toast.error('Error: Invalid Indian Mobile Number. Must be 10 digits starting with 6-9.');
            return;
        }

        setLoading(true);
        try {
            // 1. Create/Update Profile
            const profileRes = await axios.post('/doctor/patients', profile);
            const patientId = profileRes.data._id;

            // 2. Create Visit
            const visitData = {
                patientId,
                description: consultation.description,
                medicines: medicines,
                amount: consultation.amount,
                paymentMode: consultation.paymentMode
            };

            await axios.post('/doctor/visits', visitData);
            toast.success('Check-In Complete! Appointment Saved.');

            // Reset
            setProfile({ name: '', mobile: '', address: '', age: '', gender: 'Male', image: '' });
            setConsultation({ description: '', amount: '', paymentMode: 'Cash' });
            setMedicines([{ name: '' }]);

            setActiveTab('patients'); // Redirect to listing page
        } catch (error) {
            console.error(error);
            toast.error('Error processing check-in.');
        } finally {
            setLoading(false);
        }
    };

    // Shared Helpers
    const handleMedicineChange = (index, field, value) => {
        const list = [...medicines];
        list[index][field] = value;
        setMedicines(list);
    };

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 min-h-[600px]">
            {/* Header / Tabs */}
            <div className="border-b border-gray-100 p-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                <h2 className="text-xl font-bold text-gray-800 flex items-center">
                    <span className="bg-indigo-100 text-indigo-600 p-2 rounded-lg mr-3">
                        {activeTab === 'patients' ? <User size={20} /> : <FilePlus size={20} />}
                    </span>
                    {activeTab === 'patients' ? 'Patient Management' : 'New Appointment'}
                </h2>

                <div className="flex bg-gray-100 p-1 rounded-lg">
                    <button
                        onClick={() => setActiveTab('patients')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'patients' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        All Patients
                    </button>
                    <button
                        onClick={() => setActiveTab('checkin')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'checkin' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        Quick Check-In
                    </button>
                </div>
            </div>


            {/* Content Area */}
            <div className="p-6">

                {/* ---------------- PATIENTS LIST TAB ---------------- */}
                {activeTab === 'patients' && (
                    <>
                        {/* Actions Bar */}
                        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                            <div className="relative w-full md:w-96">
                                <Search className="absolute left-3 top-2.5 text-gray-400 w-5 h-5" />
                                <input
                                    type="text"
                                    name="search"
                                    autoComplete="off"
                                    placeholder="Search patients by name or mobile..."
                                    className={`pl-10 w-full p-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none ${showModal ? 'bg-gray-100 text-gray-400' : ''}`}
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    disabled={showModal}
                                    id="search-patients"
                                />
                            </div>
                            <button
                                onClick={handleAddClick}
                                className="w-full md:w-auto bg-indigo-600 text-white px-5 py-2.5 rounded-lg hover:bg-indigo-700 font-medium flex items-center justify-center gap-2 transition-colors shadow-sm"
                            >
                                <Plus size={18} />
                                Add New Patient
                            </button>
                        </div>

                        {/* Table */}
                        <div className="overflow-x-auto rounded-xl border border-gray-200">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Patient</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Contact</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Age / Gender</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">History</th>
                                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {filteredPatients.map(p => (
                                        <tr key={p._id} className="hover:bg-gray-50 transition-colors group">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="h-10 w-10 flex-shrink-0">
                                                        {p.image ? (
                                                            <img className="h-10 w-10 rounded-full object-cover border border-gray-200" src={p.image} alt="" />
                                                        ) : (
                                                            <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                                                                {p.name.charAt(0).toUpperCase()}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="ml-4">
                                                        <div className="text-sm font-medium text-gray-900">{p.name}</div>
                                                        <div className="text-xs text-gray-500">ID: {p._id.slice(-6).toUpperCase()}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {p.mobile ? (
                                                    <div className="flex items-center gap-1"><Phone size={14} /> {p.mobile}</div>
                                                ) : (
                                                    <span className="text-gray-400 italic text-xs">Not Available</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {p.age} yrs <span className="text-gray-300 mx-1">|</span> {p.gender}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <button
                                                    onClick={() => handleViewHistory(p)}
                                                    className="text-indigo-600 hover:text-indigo-800 font-medium text-xs flex items-center gap-1 bg-indigo-50 px-2 py-1 rounded"
                                                >
                                                    <Clock size={14} /> View History
                                                </button>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button
                                                    onClick={() => handleCheckInClick(p)}
                                                    className="text-indigo-600 hover:text-indigo-900 mr-3 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors"
                                                >
                                                    Add Appoinment
                                                </button>
                                                <button
                                                    onClick={() => handleEditClick(p)}
                                                    className="text-gray-400 hover:text-gray-600 p-1.5 hover:bg-gray-100 rounded-md transition-colors"
                                                >
                                                    <Edit size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {filteredPatients.length === 0 && (
                                        <tr>
                                            <td colSpan="4" className="px-6 py-12 text-center text-gray-400 italic">
                                                No patients found. Add a new patient to get started.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}

                {/* ---------------- CHECK-IN TAB ---------------- */}
                {activeTab === 'checkin' && (
                    <form onSubmit={handleCheckInSubmit} className="max-w-4xl mx-auto">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                            {/* Left Col: Patient Details */}
                            <div className="bg-gray-50/50 p-6 rounded-xl border border-gray-100">
                                <h3 className="font-bold text-gray-800 mb-4 text-sm uppercase tracking-wide flex items-center gap-2">
                                    <User size={16} /> Patient Details
                                </h3>
                                <div className="space-y-4">
                                    <div className="relative">
                                        <label className="text-xs text-gray-500 mb-1 block">Full Name</label>
                                        <input
                                            type="text"
                                            name="checkinName"
                                            className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                            required
                                            value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                                            placeholder="Enter name..."
                                            autoComplete="off"
                                        />
                                        {/* Suggestions */}
                                        {suggestions.length > 0 && (
                                            <ul className="absolute z-20 bg-white border border-gray-200 w-full mt-1 max-h-40 overflow-y-auto shadow-xl rounded-lg">
                                                {suggestions.map(s => (
                                                    <li key={s._id} className="p-2.5 hover:bg-gray-50 cursor-pointer text-sm text-gray-700 border-b border-gray-50 last:border-none" onClick={() => selectSuggestion(s)}>
                                                        <span className="font-bold text-indigo-700">{s.name}</span> <span className="text-xs text-gray-400">({s.mobile})</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs text-gray-500 mb-1 block">Mobile</label>
                                            <input
                                                type="text"
                                                name="checkinMobile"
                                                autoComplete="off"
                                                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                                placeholder="10 digit number"
                                                maxLength={10}
                                                value={profile.mobile} onChange={(e) => handleMobileInput(e, setProfile, profile)}
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs text-gray-500 mb-1 block">Age</label>
                                            <input
                                                type="number"
                                                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                                required
                                                placeholder="Enter age..."
                                                value={profile.age} onChange={(e) => setProfile({ ...profile, age: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-500 mb-1 block">Gender</label>
                                        <select
                                            className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-white"
                                            required
                                            value={profile.gender} onChange={(e) => setProfile({ ...profile, gender: e.target.value })}
                                        >
                                            <option value="Male">Male</option>
                                            <option value="Female">Female</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-500 mb-1 block">Address</label>
                                        <textarea
                                            rows="2"
                                            className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none"
                                            placeholder="Patient Address"
                                            value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Right Col: Consultation */}
                            <div>
                                <h3 className="font-bold text-gray-800 mb-4 text-sm uppercase tracking-wide flex items-center gap-2">
                                    <FilePlus size={16} /> Consultation
                                </h3>
                                <div className="space-y-4">
                                    <textarea
                                        placeholder="Diagnosis / Symptoms / Notes"
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none h-24 resize-none"
                                        required
                                        value={consultation.description} onChange={(e) => setConsultation({ ...consultation, description: e.target.value })}
                                    />

                                    {/* Medicines */}
                                    <div className="bg-indigo-50/50 p-4 rounded-lg border border-indigo-100">
                                        <label className="text-xs text-indigo-800 font-bold mb-2 block">Prescription</label>
                                        {medicines.map((med, index) => (
                                            <div key={index} className="flex gap-2 mb-2">
                                                <input
                                                    type="text" placeholder="Medicine Name"
                                                    className="flex-1 p-2 border border-gray-200 rounded text-sm focus:outline-none focus:border-indigo-400"
                                                    value={med.name} onChange={(e) => handleMedicineChange(index, 'name', e.target.value)} required
                                                />
                                                {medicines.length > 1 && (
                                                    <button type="button" onClick={() => {
                                                        const list = [...medicines]; list.splice(index, 1); setMedicines(list);
                                                    }} className="text-red-400 hover:text-red-600">&times;</button>
                                                )}
                                            </div>
                                        ))}
                                        <button type="button" onClick={() => setMedicines([...medicines, { name: '' }])} className="text-xs text-indigo-600 font-semibold hover:underline mt-1">
                                            + Add Medicine
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs text-gray-500 mb-1 block">Amount Charge</label>
                                            <input
                                                type="number" placeholder="Fee Amount"
                                                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                                required
                                                value={consultation.amount} onChange={(e) => setConsultation({ ...consultation, amount: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs text-gray-500 mb-1 block">Payment</label>
                                            <select
                                                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-white"
                                                value={consultation.paymentMode} onChange={(e) => setConsultation({ ...consultation, paymentMode: e.target.value })}
                                            >
                                                <option value="Cash">Cash</option>
                                                <option value="UPI">UPI</option>
                                            </select>
                                        </div>
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full mt-6 bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 font-bold shadow-md transition-all"
                                    >
                                        {loading ? 'Saving Appointment...' : 'Save Appointment'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </form>
                )}
            </div>

            {/* Modal for Add/Edit Patient */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                            <h3 className="font-bold text-gray-800">{modalMode === 'add' ? 'Add New Patient' : 'Edit Patient Profile'}</h3>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">&times;</button>
                        </div>
                        <form onSubmit={handleSavePatient} className="p-6 space-y-4">



                            <div>
                                <label className="text-xs text-gray-500 font-medium ml-1">Full Name</label>
                                <input
                                    type="text"
                                    name="patientName"
                                    autoComplete="off"
                                    className="w-full p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    required
                                    placeholder="Full Name"
                                    value={currentPatient.name} onChange={(e) => setCurrentPatient({ ...currentPatient, name: e.target.value })}
                                    id="modal-patient-name"
                                />
                            </div>
                            <div>
                                <label className="text-xs text-gray-500 font-medium ml-1">Mobile Number</label>
                                <input
                                    type="text"
                                    name="patientMobile"
                                    autoComplete="off"
                                    className="w-full p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"

                                    placeholder="10 digit number (Optional)"
                                    maxLength={10}
                                    value={currentPatient.mobile} onChange={(e) => handleMobileInput(e, setCurrentPatient, currentPatient)}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs text-gray-500 font-medium ml-1">Age</label>
                                    <input
                                        type="number"
                                        className="w-full p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        required
                                        placeholder="Age"
                                        value={currentPatient.age} onChange={(e) => setCurrentPatient({ ...currentPatient, age: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-gray-500 font-medium ml-1">Gender</label>
                                    <select
                                        className="w-full p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                                        required
                                        value={currentPatient.gender} onChange={(e) => setCurrentPatient({ ...currentPatient, gender: e.target.value })}
                                    >
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="text-xs text-gray-500 font-medium ml-1">Address</label>
                                <textarea
                                    name="patientAddress"
                                    className="w-full p-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                                    placeholder="Patient Address"
                                    rows="3"
                                    value={currentPatient.address} onChange={(e) => setCurrentPatient({ ...currentPatient, address: e.target.value })}
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-indigo-600 text-white py-2.5 rounded-lg hover:bg-indigo-700 font-bold shadow-md transition-all mt-4"
                            >
                                {loading ? 'Saving...' : (modalMode === 'add' ? 'Create Patient' : 'Save Changes')}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* History Modal */}
            {showHistoryModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200 max-h-[80vh] flex flex-col">
                        <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center flex-shrink-0">
                            <div>
                                <h3 className="font-bold text-gray-800">Patient History</h3>
                                {selectedPatientForHistory && (
                                    <p className="text-xs text-gray-500">{selectedPatientForHistory.name} | {selectedPatientForHistory.mobile ? selectedPatientForHistory.mobile : 'Contact Not Available'}</p>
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
                                                    <Calendar size={16} className="text-indigo-500" />
                                                    <span className="font-semibold text-gray-800">
                                                        {new Date(visit.visitDate).toLocaleDateString()}
                                                    </span>
                                                    <span className="text-xs text-gray-400">
                                                        {new Date(visit.visitDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </div>
                                                <div className="text-right">
                                                    <div className="font-bold text-gray-700">₹{visit.amount}</div>
                                                    <div className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full inline-block mt-1">
                                                        {visit.paymentMode || 'Cash'}
                                                    </div>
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
                                    <Clock size={32} className="mb-2 opacity-50" />
                                    <p>No appointment history found.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}


        </div>
    );
};

export default PatientManagement;
