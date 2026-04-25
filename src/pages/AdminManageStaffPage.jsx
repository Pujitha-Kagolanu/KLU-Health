import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Edit, Trash2, ShieldCheck, X, Users, ChevronDown } from 'lucide-react'

export function AdminManageStaffPage() {
    const [staff, setStaff] = useState([])
    const [loading, setLoading] = useState(false)

    // Edit State
    const [editingStaff, setEditingStaff] = useState(null)
    const [editName, setEditName] = useState('')
    const [editEmail, setEditEmail] = useState('')
    const [editRole, setEditRole] = useState('doctor')

    const fetchStaff = async () => {
        setLoading(true)
        try {
            const { data, error } = await supabase
                .from('users')
                .select('*')
                .in('role', ['doctor', 'pharmacist', 'receptionist', 'admin'])
                .order('id', { ascending: false })

            if (error) throw error
            setStaff(data || [])
        } catch (err) {
            console.error('Error fetching staff:', err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchStaff()
    }, [])

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this staff member?')) return
        try {
            const { error } = await supabase
                .from('users')
                .delete()
                .eq('id', id)

            if (error) throw error
            setStaff(prev => prev.filter(s => s.id !== id))
        } catch (err) {
            alert(err.message)
        }
    }

    const openEditModal = (member) => {
        setEditingStaff(member)
        setEditName(member.name || '')
        setEditEmail(member.email || '')
        setEditRole(member.role || 'doctor')
    }

    const handleUpdate = async (e) => {
        e.preventDefault()
        try {
            const { error } = await supabase
                .from('users')
                .update({
                    name: editName,
                    email: editEmail,
                    role: editRole
                })
                .eq('id', editingStaff.id)

            if (error) throw error

            setEditingStaff(null)
            fetchStaff()
        } catch (err) {
            alert(err.message)
        }
    }

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 p-6 flex flex-col items-center">
            <div className="w-full max-w-4xl">
                
                {/* Header */}
                <div className="text-center mb-10">
                    <h2 className="text-2xl font-black tracking-tight uppercase flex items-center justify-center gap-2 text-slate-900 dark:text-white">
                        <Users className="w-6 h-6 text-indigo-600" /> Manage Staff Directories
                    </h2>
                    <p className="text-slate-500 text-xs uppercase tracking-wider font-semibold mt-1">Review & Revoke System Credentials</p>
                </div>

                {/* Profiles Display Grid */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
                    <h3 className="text-sm font-bold uppercase tracking-wider mb-6">Existing Staff Profiles</h3>

                    {loading ? (
                        <p className="text-center text-slate-400 text-xs py-10">Loading active directories...</p>
                    ) : staff.length === 0 ? (
                        <p className="text-center text-slate-400 text-xs py-10">No healthcare profiles recorded.</p>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {staff.map(member => (
                                <div key={member.id} className="p-4 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 flex items-center justify-between">
                                    <div>
                                        <span className="block text-sm font-bold text-slate-800 dark:text-slate-100">{member.name || member.username}</span>
                                        <span className="text-slate-400 text-xs block">{member.email}</span>
                                        <span className="text-[10px] tracking-widest font-black uppercase text-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 px-2 py-0.5 rounded-md mt-1 inline-block">
                                            {member.role}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => openEditModal(member)}
                                            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                                        >
                                            <Edit className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(member.id)}
                                            className="p-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Edit Modal */}
                {editingStaff && (
                    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
                        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl max-w-sm w-full">
                            <div className="flex justify-between items-center mb-4">
                                <h4 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
                                    <ShieldCheck className="w-4 h-4 text-indigo-600" /> Update Credentials
                                </h4>
                                <button onClick={() => setEditingStaff(null)} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
                            </div>

                            <form onSubmit={handleUpdate} className="space-y-4">
                                <div>
                                    <label className="block text-slate-500 text-xs font-bold mb-1">NAME</label>
                                    <input type="text" value={editName} onChange={e=>setEditName(e.target.value)} className="w-full px-4 py-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-sm focus:outline-none" />
                                </div>
                                <div>
                                    <label className="block text-slate-500 text-xs font-bold mb-1">EMAIL</label>
                                    <input type="email" value={editEmail} onChange={e=>setEditEmail(e.target.value)} className="w-full px-4 py-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-sm focus:outline-none" />
                                </div>
                                <div>
                                    <label className="block text-slate-500 text-xs font-bold mb-1 uppercase tracking-wider">Role</label>
                                    <div className="relative">
                                        <select 
                                            value={editRole} 
                                            onChange={e=>setEditRole(e.target.value)} 
                                            className="w-full px-4 py-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl text-sm appearance-none pr-10 cursor-pointer focus:outline-none text-slate-800 dark:text-slate-100"
                                        >
                                            <option value="doctor">Doctor</option>
                                            <option value="pharmacist">Pharmacist</option>
                                            <option value="receptionist">Receptionist</option>
                                            <option value="admin">Admin</option>
                                        </select>
                                        <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                    </div>
                                </div>
                                <button type="submit" className="w-full py-2 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold rounded-xl text-xs uppercase tracking-wider">Save updates</button>
                            </form>
                        </div>
                    </div>
                )}

            </div>
        </div>
    )
}
