import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { UserPlus, ChevronDown } from 'lucide-react'

export function AdminStaffPage() {
    // Form State
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [pwd, setPwd] = useState('')
    const [role, setRole] = useState('doctor')
    const [msg, setMsg] = useState({ text: '', type: '' })

    const handleCreate = async (e) => {
        e.preventDefault()
        setMsg({ text: '', type: '' })

        if (!name || !email || !pwd) {
            setMsg({ text: 'Please fill in all credentials.', type: 'error' })
            return
        }

        try {
            const { error } = await supabase
                .from('users')
                .insert([{
                    name,
                    email,
                    pwd,
                    role,
                    username: name.toLowerCase().replace(' ', '_')
                }])

            if (error) throw error

            setMsg({ text: `Successfully registered new ${role}.`, type: 'success' })
            setName('')
            setEmail('')
            setPwd('')
            setRole('doctor')
        } catch (err) {
            setMsg({ text: err.message || 'Creation failed.', type: 'error' })
        }
    }

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 p-6 flex flex-col items-center justify-center">
            <div className="w-full max-w-md">
                
                {/* Header */}
                <div className="text-center mb-10">
                    <h2 className="text-2xl font-black tracking-tight uppercase flex items-center justify-center gap-2 text-slate-900 dark:text-white">
                        <UserPlus className="w-6 h-6 text-indigo-600" /> Allocate Healthcare Credentials
                    </h2>
                    <p className="text-slate-500 text-xs uppercase tracking-wider font-semibold mt-1">Add New Staff Members</p>
                </div>

                {/* Centered Form */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm">
                    <h3 className="text-sm font-bold uppercase tracking-wider mb-4 text-center">Add Staff Member</h3>

                    {msg.text && (
                        <div className={`p-3 rounded-xl mb-4 text-xs font-semibold ${msg.type === 'success' ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-600' : 'bg-red-500/10 border border-red-500/20 text-red-600'}`}>
                            {msg.text}
                        </div>
                    )}

                    <form onSubmit={handleCreate} className="space-y-4">
                        <div>
                            <label className="block text-slate-500 text-xs font-bold mb-1 uppercase tracking-wider">Full Name</label>
                            <input
                                type="text"
                                value={name}
                                onChange={e=>setName(e.target.value)}
                                placeholder="Dr. John Doe"
                                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-slate-500 text-xs font-bold mb-1 uppercase tracking-wider">Email Address</label>
                            <input
                                type="email"
                                value={email}
                                onChange={e=>setEmail(e.target.value)}
                                placeholder="staff@klu.com"
                                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-slate-500 text-xs font-bold mb-1 uppercase tracking-wider">Password</label>
                            <input
                                type="password"
                                value={pwd}
                                onChange={e=>setPwd(e.target.value)}
                                placeholder="••••••••"
                                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-slate-500 text-xs font-bold mb-1 uppercase tracking-wider">Role</label>
                            <div className="relative">
                                <select
                                    value={role}
                                    onChange={e=>setRole(e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none appearance-none pr-10 cursor-pointer"
                                >
                                    <option value="doctor">Doctor</option>
                                    <option value="pharmacist">Pharmacist</option>
                                    <option value="receptionist">Receptionist</option>
                                    <option value="admin">Admin</option>
                                </select>
                                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="w-full py-2.5 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold rounded-xl text-xs tracking-widest uppercase hover:bg-slate-800 dark:hover:bg-slate-200 transition shadow-sm"
                        >
                            Create Member
                        </button>
                    </form>
                </div>

            </div>
        </div>
    )
}
