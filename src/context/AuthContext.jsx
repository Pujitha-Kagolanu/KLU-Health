import { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext({})

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [theme, setTheme] = useState(localStorage.getItem('klu_theme') || 'light')

    useEffect(() => {
        const root = window.document.documentElement
        if (theme === 'dark') {
            root.classList.add('dark')
        } else {
            root.classList.remove('dark')
        }
        localStorage.setItem('klu_theme', theme)
    }, [theme])

    const [activeTab, setActiveTab] = useState('')

    useEffect(() => {
        if (user) {
            if (user.role === 'admin') setActiveTab('admin_staff')
            else if (user.role === 'patient') setActiveTab('book_appointment')
            else if (user.role === 'doctor') setActiveTab('schedules')
            else if (user.role === 'pharmacist') setActiveTab('pharma_cart')
            else if (user.role === 'receptionist') setActiveTab('book_appointment')
        }
    }, [user])

    const toggleTheme = () => {
        setTheme(prev => prev === 'dark' ? 'light' : 'dark')
    }



    useEffect(() => {
        // Check local storage for persistent login
        const storedUser = localStorage.getItem('klu_hospital_user')
        if (storedUser) {
            try {
                setUser(JSON.parse(storedUser))
            } catch (e) {
                console.error('Failed to parse stored user')
            }
        }
        setLoading(false)
    }, [])

    const login = async (email, pwd) => {
        try {
            // Check for static admin
            if (email === 'admin@klu.com' && pwd === 'admin') {
                const adminUser = {
                    id: 'admin-static-id',
                    username: 'admin',
                    email: 'admin@klu.com',
                    role: 'admin',
                    name: 'KL Virtual Med Admin'
                }
                setUser(adminUser)
                localStorage.setItem('klu_hospital_user', JSON.stringify(adminUser))
                return { success: true }
            }

            // Query the users table in Supabase
            const { data, error } = await supabase
                .from('users')
                .select('*')
                .eq('email', email)
                .eq('pwd', pwd)
                .single()

            if (error || !data) {
                return { success: false, error: 'Invalid email or password' }
            }

            setUser(data)
            localStorage.setItem('klu_hospital_user', JSON.stringify(data))
            return { success: true }
        } catch (err) {
            console.error('Login error:', err)
            return { success: false, error: err.message }
        }
    }

    const signupPatient = async (patientData) => {
        try {
            // Check if email already exists
            const { data: existingUser } = await supabase
                .from('users')
                .select('id')
                .eq('email', patientData.email)
                .maybeSingle()

            if (existingUser) {
                return { success: false, error: 'Email already registered' }
            }

            // Insert new patient
            const { data, error } = await supabase
                .from('users')
                .insert([{
                    username: patientData.username || patientData.email.split('@')[0],
                    email: patientData.email,
                    pwd: patientData.pwd,
                    role: 'patient',
                    name: patientData.name,
                    age: parseInt(patientData.age),
                    gender: patientData.gender
                }])
                .select()
                .single()

            if (error) throw error

            setUser(data)
            localStorage.setItem('klu_hospital_user', JSON.stringify(data))
            return { success: true }
        } catch (err) {
            console.error('Signup error:', err)
            return { success: false, error: err.message }
        }
    }

    const adminCreateUser = async (userData) => {
        try {
            const { data, error } = await supabase
                .from('users')
                .insert([{
                    username: userData.username,
                    email: userData.email,
                    pwd: userData.pwd,
                    role: userData.role,
                    name: userData.name
                }])
                .select()
                .single()

            if (error) throw error
            return { success: true, data }
        } catch (err) {
            console.error('Admin create user error:', err)
            return { success: false, error: err.message }
        }
    }

    const logout = () => {
        setUser(null)
        localStorage.removeItem('klu_hospital_user')
    }

    return (
        <AuthContext.Provider value={{ user, loading, login, signupPatient, adminCreateUser, logout, theme, toggleTheme, activeTab, setActiveTab }}>
            {!loading ? children : (
                <div className="flex items-center justify-center h-screen bg-slate-900 text-white">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
                </div>
            )}
        </AuthContext.Provider>
    )
}

export const useAuth = () => useContext(AuthContext)
