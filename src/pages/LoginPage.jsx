import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { LogIn, UserPlus, ShieldAlert, ChevronDown } from 'lucide-react'

export function LoginPage() {
    const [isLogin, setIsLogin] = useState(true)
    const [email, setEmail] = useState('')
    const [pwd, setPwd] = useState('')
    const [name, setName] = useState('')
    const [age, setAge] = useState('')
    const [gender, setGender] = useState('Male')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const { login, signupPatient } = useAuth()
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            if (isLogin) {
                const res = await login(email, pwd)
                if (res.success) {
                    navigate('/portal')
                } else {
                    setError(res.error || 'Invalid credentials')
                }
            } else {
                if (!email || !pwd || !name || !age) {
                    setError('Please fill in all fields')
                    setLoading(false)
                    return
                }
                const res = await signupPatient({
                    email,
                    pwd,
                    name,
                    age,
                    gender
                })
                if (res.success) {
                    navigate('/portal')
                } else {
                    setError(res.error || 'Account creation failed')
                }
            }
        } catch (err) {
            setError('System fault. Please retry.')
            console.error(err)
        } finally {
            setLoading(false)
        }
    }



    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center items-center p-4 transition-colors duration-300">
            <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm">
                
                <h2 className="text-2xl font-bold text-center text-slate-800 dark:text-slate-100 tracking-tight mb-2">
                    KL VIRTUAL MED
                </h2>
                <p className="text-slate-500 text-center text-xs mb-6 uppercase font-semibold tracking-wider">
                    {isLogin ? 'Secure Authentication' : 'Create Patient ID'}
                </p>

                {error && (
                    <div className="mb-6 p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-600 dark:text-red-400 text-xs font-medium">
                        <ShieldAlert className="w-4 h-4 flex-shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-xl mb-4">
                        <button
                            type="button"
                            onClick={() => { setIsLogin(true); setError(''); }}
                            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition ${isLogin ? 'bg-white dark:bg-slate-800 shadow text-slate-800 dark:text-slate-100' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
                        >
                            Log In
                        </button>
                        <button
                            type="button"
                            onClick={() => { setIsLogin(false); setError(''); }}
                            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition ${!isLogin ? 'bg-white dark:bg-slate-800 shadow text-slate-800 dark:text-slate-100' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
                        >
                            Register
                        </button>
                    </div>

                    {!isLogin && (
                        <>
                            <div>
                                <label className="block text-slate-600 dark:text-slate-400 text-xs font-bold mb-1">NAME</label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="John Doe"
                                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:border-slate-400"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-slate-600 dark:text-slate-400 text-xs font-bold mb-1">AGE</label>
                                    <input
                                        type="number"
                                        value={age}
                                        onChange={(e) => setAge(e.target.value)}
                                        placeholder="25"
                                        className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:border-slate-400"
                                    />
                                </div>
                                <div>
                                    <label className="block text-slate-600 dark:text-slate-400 text-xs font-bold mb-1">GENDER</label>
                                    <div className="relative">
                                        <select
                                            value={gender}
                                            onChange={(e) => setGender(e.target.value)}
                                            className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:border-slate-400 appearance-none pr-10 cursor-pointer"
                                        >
                                            <option value="Male">Male</option>
                                            <option value="Female">Female</option>
                                            <option value="Other">Other</option>
                                        </select>
                                        <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    <div>
                        <label className="block text-slate-600 dark:text-slate-400 text-xs font-bold mb-1">EMAIL ADDRESS</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="user@example.com"
                            className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:border-slate-400"
                        />
                    </div>

                    <div>
                        <label className="block text-slate-600 dark:text-slate-400 text-xs font-bold mb-1">PASSWORD</label>
                        <input
                            type="password"
                            value={pwd}
                            onChange={(e) => setPwd(e.target.value)}
                            placeholder="••••••••"
                            className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:border-slate-400"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-2.5 px-4 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-900 font-semibold rounded-xl text-sm flex justify-center items-center gap-2 transition disabled:opacity-50"
                    >
                        {loading ? (
                            <div className="w-4 h-4 border-2 border-slate-400 border-t-white rounded-full animate-spin"></div>
                        ) : isLogin ? (
                            <>
                                <LogIn className="w-4 h-4" />
                                <span>Sign In</span>
                            </>
                        ) : (
                            <>
                                <UserPlus className="w-4 h-4" />
                                <span>Create Account</span>
                            </>
                        )}
                    </button>


                </form>
            </div>
        </div>
    )
}
