import { useState, useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { ConnectVirtually } from '../components/ConnectVirtually'
import {
    Calendar, Clock, ShoppingCart, FileText, CheckCircle,
    Award, ShieldAlert, CheckSquare, Plus, CreditCard, X, ChevronDown
} from 'lucide-react'
import { jsPDF } from 'jspdf'

const getLocalDateString = (date = new Date()) => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
}

export function Dashboard() {
    const { user, adminCreateUser, activeTab, setActiveTab } = useAuth()

    if (user && user.role === 'admin') {
        return <Navigate to="/admin/staff" />
    }

    // Fallback data triggers
    const [useMockDB, setUseMockDB] = useState(false)

    // Admin State
    const [doctors, setDoctors] = useState([])
    const [staffName, setStaffName] = useState('')
    const [staffEmail, setStaffEmail] = useState('')
    const [staffPwd, setStaffPwd] = useState('')
    const [staffRole, setStaffRole] = useState('doctor')
    const [adminMsg, setAdminMsg] = useState('')

    // Patient/Booking State
    const [selectedDoctor, setSelectedDoctor] = useState('')
    const [selectedDate, setSelectedDate] = useState(getLocalDateString())
    const [bookedSlots, setBookedSlots] = useState([])
    const [selectedSlot, setSelectedSlot] = useState('')
    const [bookedForName, setBookedForName] = useState('')
    const [showRazorpay, setShowRazorpay] = useState(false)
    const [myAppointments, setMyAppointments] = useState([])

    // Doctor State
    const [doctorSchedules, setDoctorSchedules] = useState([])
    const [lastUpdated, setLastUpdated] = useState(Date.now())

    // Pharmacist State
    const [medicines, setMedicines] = useState([])
    const [cart, setCart] = useState([])
    const [pharmaPatientName, setPharmaPatientName] = useState('')
    const [medicineSearch, setMedicineSearch] = useState('')

    const RAZORPAY_KEY = 'rzp_test_ShpL9wGz0Hm1Gs'

    // Generate daily time slots (10:00 AM to 9:00 PM)
    const generateSlots = () => {
        const slots = []
        let hour = 10
        let minute = 0

        while (hour < 21) {
            const hString = hour.toString().padStart(2, '0')
            const mString = minute.toString().padStart(2, '0')
            slots.push(`${hString}:${mString}`)

            minute += 15
            if (minute === 60) {
                hour += 1
                minute = 0
            }
        }
        return slots
    }

    const availableSlots = generateSlots()

    // Filter Slots for booking restrictions:
    // 1. No past times on current day.
    // 2. Minimum 30 minutes buffer for same-day bookings.
    const filterValidSlots = (dateString, slotsArray) => {
        const today = new Date()
        const todayStr = getLocalDateString(today)

        if (dateString < todayStr) return [] // Past date!
        if (dateString > todayStr) return slotsArray // Future date!

        const currentHour = today.getHours()
        const currentMinute = today.getMinutes()

        return slotsArray.filter(slot => {
            const [slotHour, slotMin] = slot.split(':').map(Number)
            
            // Convert everything to minutes since midnight for strict comparisons
            const currentTotalMins = (currentHour * 60) + currentMinute
            const slotTotalMins = (slotHour * 60) + slotMin

            // Must be at least 30 mins from now
            return slotTotalMins >= (currentTotalMins + 30)
        })
    }

    const getMinMaxDates = () => {
        const today = new Date()
        const nextWeek = new Date()
        nextWeek.setDate(today.getDate() + 7)

        return {
            min: getLocalDateString(today),
            max: getLocalDateString(nextWeek)
        }
    }

    const dateBounds = getMinMaxDates()

    const getMockDB = () => {
        const db = localStorage.getItem('klu_mock_db')
        if (db) return JSON.parse(db)
        return { users: [], appointments: [], medicines: [] }
    }
    const setMockDB = (data) => {
        localStorage.setItem('klu_mock_db', JSON.stringify(data))
    }

    const fetchData = async () => {
        if (!user) return

        try {
            const { data: docData, error: docError } = await supabase
                .from('users')
                .select('*')
                .eq('role', 'doctor')

            if (docError) throw docError
            setDoctors(docData || [])

            const { data: medData, error: medError } = await supabase
                .from('medicines')
                .select('*')

            if (medError) throw medError
            setMedicines(medData && medData.length > 0 ? medData : getStaticMedicines())

            if (user.role === 'patient' || user.role === 'receptionist') {
                let query = supabase
                    .from('appointments')
                    .select('*, doctor:doctor_id(name)')

                if (user.role === 'patient') {
                    query = query.or(`patient_id.eq.${user.id},booked_by.eq.${user.id}`)
                }

                const { data: apptData } = await query
                setMyAppointments(apptData || [])
            }

            if (user.role === 'doctor') {
                const { data: apptData } = await supabase
                    .from('appointments')
                    .select('*, patient:patient_id(name, email)')
                    .eq('doctor_id', user.id)
                setDoctorSchedules(apptData || [])
            }

        } catch (err) {
            console.error('Error fetching from Supabase:', err)
        }
    }

    const loadMockData = () => {
        const db = getMockDB()
        const mockDocs = db.users.filter(u => u.role === 'doctor')
        setDoctors(mockDocs.length ? mockDocs : [
            { id: 101, name: 'Dr. Smith', email: 'smith@klu.com', role: 'doctor' },
            { id: 102, name: 'Dr. Jones', email: 'jones@klu.com', role: 'doctor' }
        ])
        setMedicines(db.medicines.length ? db.medicines : getStaticMedicines())
        if (user.role === 'patient') {
            setMyAppointments(db.appointments.filter(a => a.patient_id === user.id || a.booked_by === user.id))
        } else if (user.role === 'doctor') {
            setDoctorSchedules(db.appointments.filter(a => a.doctor_id === user.id))
        } else {
            setMyAppointments(db.appointments)
        }
    }

    useEffect(() => {
        fetchData()
    }, [user, useMockDB])

    useEffect(() => {
        if (!selectedDoctor || !selectedDate) return

        const fetchBookedSlots = async () => {
            if (useMockDB) {
                const db = getMockDB()
                const booked = db.appointments
                    .filter(a => String(a.doctor_id) === String(selectedDoctor) && a.date === selectedDate)
                    .map(a => a.time_slot)
                setBookedSlots(booked)
            } else {
                const { data } = await supabase
                    .from('appointments')
                    .select('time_slot')
                    .eq('doctor_id', selectedDoctor)
                    .eq('date', selectedDate)
                setBookedSlots(data?.map(d => d.time_slot) || [])
            }
        }
        fetchBookedSlots()
    }, [selectedDoctor, selectedDate, useMockDB, lastUpdated])

    const getStaticMedicines = () => [
        { id: 1, name: 'Paracetamol 500mg', price: 20 },
        { id: 2, name: 'Amoxicillin 500mg', price: 120 },
        { id: 3, name: 'Ibuprofen 400mg', price: 45 },
        { id: 4, name: 'Cetirizine 10mg', price: 30 },
        { id: 5, name: 'Omeprazole 20mg', price: 85 },
        { id: 6, name: 'Azithromycin 500mg', price: 150 },
        { id: 7, name: 'Metformin 500mg', price: 40 },
        { id: 8, name: 'Atorvastatin 10mg', price: 110 }
    ]

    const handleAdminCreate = async (e) => {
        e.preventDefault()
        setAdminMsg('')
        if (!staffName || !staffEmail || !staffPwd) {
            setAdminMsg('Please fill all fields')
            return
        }

        if (useMockDB) {
            const db = getMockDB()
            const newUser = {
                id: Date.now(),
                name: staffName,
                username: staffName.toLowerCase().replace(' ', '_'),
                email: staffEmail,
                pwd: staffPwd,
                role: staffRole
            }
            db.users.push(newUser)
            setMockDB(db)
            setAdminMsg(`Success: ${staffRole} account created!`)
            setStaffName(''); setStaffEmail(''); setStaffPwd('')
            loadMockData()
        } else {
            const res = await adminCreateUser({
                name: staffName,
                username: staffName.toLowerCase().replace(' ', '_'),
                email: staffEmail,
                pwd: staffPwd,
                role: staffRole
            })
            if (res.success) {
                setAdminMsg(`Success: ${staffRole} account created!`)
                setStaffName(''); setStaffEmail(''); setStaffPwd('')
                fetchData()
            } else {
                if (res.error && res.error.includes('row-level security')) {
                    setAdminMsg(`Error: Supabase RLS restriction. Configure policies or try Sandbox.`)
                } else {
                    setAdminMsg(`Error: ${res.error}`)
                }
            }
        }
    }

    const handleBookingCheckout = () => {
        if (!selectedDoctor || !selectedSlot) {
            alert('Please select a doctor and time slot')
            return
        }
        
        try {
            if (window.Razorpay) {
                const options = {
                    key: RAZORPAY_KEY,
                    amount: 50000, 
                    currency: 'INR',
                    name: 'KL Virtual Med',
                    description: 'Healthcare Consult Fee',
                    handler: function (response) {
                        finalizeBooking()
                    },
                    theme: {
                        color: '#0f172a'
                    }
                }
                const rzp = new window.Razorpay(options)
                rzp.open()
            } else {
                setShowRazorpay(true)
            }
        } catch (e) {
            setShowRazorpay(true)
        }
    }

    const finalizeBooking = async () => {
        setShowRazorpay(false)
        const apptData = {
            doctor_id: selectedDoctor,
            patient_id: user.role === 'patient' ? user.id : null,
            booked_by: user.id,
            date: selectedDate,
            time_slot: selectedSlot,
            booked_for_name: bookedForName || (user.role === 'patient' ? user.name : ''),
            amount: 500,
            payment_status: 'paid'
        }

        if (useMockDB) {
            const db = getMockDB()
            const newAppt = {
                id: Date.now(),
                ...apptData,
                doctor: { name: doctors.find(d => String(d.id) === String(selectedDoctor))?.name || 'Doctor' }
            }
            db.appointments.push(newAppt)
            setMockDB(db)
            alert('Booking successful!')
            setSelectedSlot('')
            setBookedForName('')
            setLastUpdated(Date.now())
            loadMockData()
        } else {
            const { error } = await supabase.from('appointments').insert([apptData])
            if (error) {
                alert(`Booking failed. Check Supabase parameters.`)
            } else {
                alert('Booking successful!')
                setSelectedSlot('')
                setBookedForName('')
                setLastUpdated(Date.now())
                fetchData()
            }
        }
    }

    const addToCart = (med) => {
        setCart(prev => {
            const existing = prev.find(item => item.id === med.id)
            if (existing) {
                return prev.map(item => item.id === med.id ? { ...item, quantity: item.quantity + 1 } : item)
            }
            return [...prev, { ...med, quantity: 1 }]
        })
    }

    const reduceQuantity = (id) => {
        setCart(prev => {
            const existing = prev.find(item => item.id === id)
            if (existing && existing.quantity > 1) {
                return prev.map(item => item.id === id ? { ...item, quantity: item.quantity - 1 } : item)
            }
            return prev.filter(item => item.id !== id)
        })
    }

    const removeFromCart = (id) => {
        setCart(prev => prev.filter(item => item.id !== id))
    }

    const generatePDFBill = () => {
        if (cart.length === 0) return
        const doc = new jsPDF()
        
        // Header
        doc.setFillColor(15, 23, 42) // slate-900
        doc.rect(0, 0, 210, 40, 'F')
        
        doc.setTextColor(255, 255, 255)
        doc.setFontSize(24)
        doc.setFont("helvetica", "bold")
        doc.text('KL VIRTUAL MED', 20, 25)
        
        doc.setFontSize(10)
        doc.setFont("helvetica", "normal")
        doc.text('Elite Healthcare Services & Pharmacy', 20, 32)
        
        // Invoice Details
        doc.setTextColor(15, 23, 42)
        doc.setFontSize(14)
        doc.setFont("helvetica", "bold")
        doc.text('INVOICE / RECEIPT', 20, 55)
        
        doc.setFontSize(10)
        doc.setFont("helvetica", "normal")
        doc.text(`Date: ${new Date().toLocaleString('en-IN')}`, 20, 65)
        doc.text(`Invoice No: KLVM-${Math.floor(100000 + Math.random() * 900000)}`, 20, 72)
        doc.text(`Patient Name: ${pharmaPatientName || 'Anonymous Patient'}`, 20, 79)
        
        // Table Headers
        doc.setFillColor(241, 245, 249) // slate-100
        doc.rect(20, 90, 170, 8, 'F')
        
        doc.setFont("helvetica", "bold")
        doc.text('Item Description', 25, 95)
        doc.text('Price', 100, 95)
        doc.text('Qty', 130, 95)
        doc.text('Total (Rs)', 160, 95)
        
        // Table Rows
        doc.setFont("helvetica", "normal")
        let y = 105
        let total = 0
        cart.forEach((item) => {
            const cost = item.price * item.quantity
            total += cost
            
            doc.text(item.name, 25, y)
            doc.text(`${item.price}`, 100, y)
            doc.text(`${item.quantity}`, 130, y)
            doc.text(`${cost}`, 160, y)
            
            // Draw line
            doc.setDrawColor(226, 232, 240) // slate-200
            doc.line(20, y + 2, 190, y + 2)
            y += 10
        })
        
        // Total Section
        y += 5
        doc.setFont("helvetica", "bold")
        doc.text('Grand Total:', 120, y)
        doc.setFontSize(14)
        doc.text(`Rs. ${total}`, 160, y)
        
        // Footer
        doc.setFontSize(8)
        doc.setTextColor(148, 163, 184) // slate-400
        doc.text('Thank you for choosing KL Virtual Med. Get well soon!', 105, 280, { align: 'center' })
        
        doc.save(`Bill_${pharmaPatientName || 'Patient'}.pdf`)
        setCart([])
        setPharmaPatientName('')
    }

    const validSlots = filterValidSlots(selectedDate, availableSlots)

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 p-6 flex flex-col items-center">
            <div className="w-full max-w-5xl">

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 mb-8 shadow-sm">
                    <div className="flex items-center gap-3">
                        <Clock className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                        <div>
                            <span className="block font-medium text-slate-500 text-xs">HOSPITAL TIMINGS</span>
                            <span className="text-lg font-bold">10:00 AM — 9:00 PM</span>
                        </div>
                    </div>
                </div>

                {/* --- TAB CONTENT AREA ONLY (Sidebar removed) --- */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-6">

                    {activeTab === 'connect_virtually' && (user.role === 'patient' || user.role === 'doctor') && (
                        <ConnectVirtually />
                    )}

                    {activeTab === 'admin_staff' && user.role === 'admin' && (
                        <div>
                            <h3 className="text-xl font-bold mb-1">Add Hospital Staff</h3>
                            <p className="text-slate-500 text-sm mb-6">Allocate healthcare credentials.</p>

                            {adminMsg && <div className="p-4 rounded-xl mb-4 text-sm bg-slate-100 border border-slate-200 dark:bg-slate-800 dark:border-slate-700">{adminMsg}</div>}

                            <form onSubmit={handleAdminCreate} className="space-y-4 max-w-md">
                                <input type="text" value={staffName} onChange={e=>setStaffName(e.target.value)} placeholder="Full Name" className="w-full px-4 py-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl" />
                                <input type="email" value={staffEmail} onChange={e=>setStaffEmail(e.target.value)} placeholder="Email" className="w-full px-4 py-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl" />
                                <input type="password" value={staffPwd} onChange={e=>setStaffPwd(e.target.value)} placeholder="Password" className="w-full px-4 py-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl" />
                                <select value={staffRole} onChange={e=>setStaffRole(e.target.value)} className="w-full px-4 py-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl">
                                    <option value="doctor">Doctor</option>
                                    <option value="pharmacist">Pharmacist</option>
                                    <option value="receptionist">Receptionist</option>
                                </select>
                                <button type="submit" className="w-full py-2 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-xl font-medium">Create Member</button>
                            </form>
                        </div>
                    )}

                    {activeTab === 'book_appointment' && (user.role === 'patient' || user.role === 'receptionist') && (
                        <div>
                            <h3 className="text-xl font-bold mb-4">Book Visit</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                                <div className="relative">
                                    <select 
                                        value={selectedDoctor} 
                                        onChange={e=>setSelectedDoctor(e.target.value)} 
                                        className="w-full px-4 py-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl appearance-none pr-10 cursor-pointer focus:outline-none"
                                    >
                                        <option value="">-- Choose Doctor --</option>
                                        {doctors.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}
                                    </select>
                                    <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                </div>
                                <input type="date" onClick={(e) => e.target.showPicker()} value={selectedDate} min={dateBounds.min} max={dateBounds.max} onChange={e=>setSelectedDate(e.target.value)} className="px-4 py-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl cursor-pointer" />
                            </div>

                            {user.role === 'receptionist' && <input type="text" value={bookedForName} onChange={e=>setBookedForName(e.target.value)} placeholder="Patient Name" className="mb-4 px-4 py-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl w-full max-w-md block" />}

                            {selectedDoctor && (
                                <div>
                                    <span className="block font-medium text-sm mb-3">Available slots (Future & 30-min buffer)</span>
                                    {validSlots.length === 0 ? (
                                        <div className="text-slate-400 text-sm py-4">No available slots left for this date.</div>
                                    ) : (
                                        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                                            {validSlots.map(slot => {
                                                const isBooked = bookedSlots.includes(slot)
                                                return (
                                                    <button key={slot} disabled={isBooked} onClick={()=>setSelectedSlot(slot)} className={`py-2 text-sm rounded-xl border ${isBooked ? 'bg-slate-100 text-slate-300 cursor-not-allowed dark:bg-slate-800 dark:text-slate-600' : selectedSlot === slot ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold' : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-slate-400'}`}>
                                                        {slot}
                                                    </button>
                                                )
                                            })}
                                        </div>
                                    )}
                                </div>
                            )}

                            {selectedSlot && <button onClick={handleBookingCheckout} className="mt-6 px-6 py-2 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-xl font-medium">Proceed To Payment</button>}
                        </div>
                    )}

                    {activeTab === 'patient_orders' && (user.role === 'patient' || user.role === 'receptionist') && (
                        <div>
                            <h3 className="text-xl font-bold mb-4">Consultations</h3>
                            {myAppointments.length === 0 ? <p className="text-slate-400 text-center py-6">No scheduled visits.</p> : (
                                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {myAppointments.map(a=>(
                                        <div key={a.id} className="py-3 flex justify-between">
                                            <div>
                                                <span className="block font-semibold">Dr. {a.doctor?.name || 'Assigned'}</span>
                                                <span className="text-xs text-slate-500">{a.date} at {a.time_slot}</span>
                                            </div>
                                            <span className="text-xs bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full font-medium flex items-center h-fit">Paid</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'schedules' && user.role === 'doctor' && (
                        <div>
                            <h3 className="text-xl font-bold mb-4">Doctor Schedules</h3>
                            {doctorSchedules.length === 0 ? <p className="text-slate-400 text-center py-6">No patients scheduled.</p> : (
                                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {doctorSchedules.map(a=>(
                                        <div key={a.id} className="py-3">
                                            <span className="block font-semibold">{a.booked_for_name || a.patient?.name || 'Anonymous'}</span>
                                            <span className="text-xs text-slate-500">{a.date} — Slot: {a.time_slot}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'pharma_cart' && user.role === 'pharmacist' && (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            {/* Inventory Section (e-commerce style) */}
                            <div className="lg:col-span-2">
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                                    <h3 className="text-xl font-black uppercase tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                                        <ShoppingCart className="w-5 h-5 text-indigo-600" /> KL Virtual Med Pharmacy Inventory
                                    </h3>
                                    <div className="w-full sm:w-64">
                                        <input 
                                            type="text" 
                                            value={medicineSearch} 
                                            onChange={e => setMedicineSearch(e.target.value)} 
                                            placeholder="Search medicines..." 
                                            className="w-full px-4 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-indigo-500 transition"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {medicines
                                        .filter(m => m.name.toLowerCase().includes(medicineSearch.toLowerCase()))
                                        .map(m => (
                                            <div key={m.id} className="p-4 border border-slate-100 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 flex flex-col justify-between hover:shadow-md transition group">
                                                <div>
                                                    <div className="flex justify-between items-start gap-2 mb-1">
                                                        <span className="text-sm font-bold text-slate-800 dark:text-slate-100 group-hover:text-indigo-600 transition">{m.name}</span>
                                                        <span className="text-xs font-black px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">Rx</span>
                                                    </div>
                                                    <p className="text-slate-400 text-xs mb-3">Persistent therapeutic wellness essentials.</p>
                                                </div>
                                                <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-50 dark:border-slate-800/50">
                                                    <span className="text-sm font-black text-slate-900 dark:text-slate-50">Rs. {m.price}</span>
                                                    <button 
                                                        onClick={() => addToCart(m)} 
                                                        className="px-4 py-1.5 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-900 text-xs font-bold rounded-xl transition shadow-sm flex items-center gap-1"
                                                    >
                                                        <Plus className="w-3 h-3" /> Add Item
                                                    </button>
                                                </div>
                                            </div>
                                        ))
                                    }
                                </div>
                            </div>

                            {/* Billing Slip System (right side) */}
                            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm h-fit">
                                <h3 className="text-sm font-bold uppercase tracking-wider mb-6 pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
                                    <FileText className="w-4 h-4 text-slate-500" /> Invoice Breakdown
                                </h3>
                                
                                <div className="mb-6">
                                    <label className="block text-slate-500 text-xs font-bold mb-1 uppercase tracking-wider">Patient / Recipient Name</label>
                                    <input
                                        type="text"
                                        value={pharmaPatientName}
                                        onChange={(e) => setPharmaPatientName(e.target.value)}
                                        placeholder="Type patient name..."
                                        className="w-full px-4 py-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-sm focus:outline-none focus:border-indigo-500 transition"
                                    />
                                </div>

                                {cart.length === 0 ? (
                                    <div className="text-center py-10">
                                        <ShoppingCart className="w-8 h-8 text-slate-200 dark:text-slate-800 mx-auto mb-2" />
                                        <p className="text-xs text-slate-400">Your billing cart is currently empty.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                                            {cart.map(c => (
                                                <div key={c.id} className="text-xs py-2 flex items-center justify-between border-b border-slate-100 dark:border-slate-800/50">
                                                    <div>
                                                        <span className="font-bold text-slate-800 dark:text-slate-200 block">{c.name}</span>
                                                        <span className="text-slate-400">Rs. {c.price} x {c.quantity}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-950">
                                                            <button
                                                                onClick={() => reduceQuantity(c.id)}
                                                                className="px-2.5 py-1 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold"
                                                            >
                                                                -
                                                            </button>
                                                            <span className="px-1 text-slate-800 dark:text-slate-200 font-bold min-w-[15px] text-center">{c.quantity}</span>
                                                            <button
                                                                onClick={() => addToCart(c)}
                                                                className="px-2.5 py-1 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold"
                                                            >
                                                                +
                                                            </button>
                                                        </div>
                                                        <button
                                                            onClick={() => removeFromCart(c.id)}
                                                            className="p-1 hover:text-red-500 text-slate-400 transition"
                                                        >
                                                            <X className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Financial totals */}
                                        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
                                            <div className="flex justify-between text-xs text-slate-400">
                                                <span>Subtotal</span>
                                                <span>Rs. {cart.reduce((t,i)=>t+(i.price*i.quantity),0)}</span>
                                            </div>
                                            <div className="flex justify-between text-xs text-slate-400">
                                                <span>Est. Tax (GST 0%)</span>
                                                <span>Rs. 0</span>
                                            </div>
                                            <div className="flex justify-between font-black text-sm text-slate-900 dark:text-white pt-2 border-t border-dashed border-slate-100 dark:border-slate-800">
                                                <span>Total Payable</span>
                                                <span className="text-indigo-600 dark:text-indigo-400">Rs. {cart.reduce((t,i)=>t+(i.price*i.quantity),0)}</span>
                                            </div>
                                        </div>

                                        <button 
                                            onClick={generatePDFBill} 
                                            className="w-full py-2.5 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-900 rounded-xl text-xs font-bold tracking-widest uppercase shadow-md transition mt-2"
                                        >
                                            Generate Receipt PDF
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                </div>

                {/* Simulated Razorpay for fallback */}
                {showRazorpay && (
                    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl max-w-sm w-full shadow-xl">
                            <span className="text-xs text-slate-400 font-bold tracking-wider">RAZORPAY GATEWAY</span>
                            <h3 className="text-lg font-bold mb-4">Appointment checkout</h3>
                            <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl mb-4 font-bold">₹ 500.00</div>
                            <button onClick={finalizeBooking} className="w-full py-2 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-xl font-medium">Pay Successfully</button>
                            <button onClick={()=>setShowRazorpay(false)} className="w-full mt-2 text-xs text-slate-400 py-1">Cancel</button>
                        </div>
                    </div>
                )}

            </div>
        </div>
    )
}
