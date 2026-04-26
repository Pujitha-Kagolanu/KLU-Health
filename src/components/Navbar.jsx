import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { LogOut, User, Sun, Moon, Menu, X, Calendar, CheckSquare, Award, ShoppingCart, UserPlus, Home, TrendingUp, Edit, Video } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link, useLocation } from 'react-router-dom'

export function Navbar() {
    const { user, logout, theme, toggleTheme, activeTab, setActiveTab } = useAuth()
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const location = useLocation()

    if (!user) {
        return (
            <nav className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-50 transition-colors duration-300">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center">
                            <span className="text-lg font-black tracking-widest text-slate-900 dark:text-slate-50">
                                KL VIRTUAL MED
                            </span>
                        </div>
                        <div className="flex items-center gap-4">
                            <button
                                onClick={toggleTheme}
                                className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                            >
                                {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-indigo-600" />}
                            </button>
                            <Link
                                to="/login"
                                className="px-4 py-2 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-900 rounded-xl text-xs font-bold tracking-widest transition shadow-sm"
                            >
                                SIGN IN
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>
        )
    }

    const menuItems = []
    if (user.role === 'admin') {
        menuItems.push({ id: 'admin_staff', label: 'ADD STAFF', icon: UserPlus, path: '/admin/staff' })
        menuItems.push({ id: 'admin_manage_staff', label: 'MANAGE STAFF', icon: Edit, path: '/admin/manage' })
        menuItems.push({ id: 'admin_revenue', label: 'REVENUE & ORDERS', icon: TrendingUp, path: '/admin/revenue' })
    }
    if (user.role === 'patient' || user.role === 'receptionist') {
        menuItems.push({ id: 'book_appointment', label: 'BOOK VISIT', icon: Calendar, path: '/portal' })
        menuItems.push({ id: 'patient_orders', label: 'CONSULTATIONS', icon: CheckSquare, path: '/portal' })
    }
    if (user.role === 'patient') {
        menuItems.push({ id: 'connect_virtually', label: 'CONNECT VIRTUALLY', icon: Video, path: '/portal' })
    }
    if (user.role === 'doctor') {
        menuItems.push({ id: 'schedules', label: 'MY SCHEDULES', icon: Award, path: '/portal' })
        menuItems.push({ id: 'connect_virtually', label: 'CONNECT VIRTUALLY', icon: Video, path: '/portal' })
    }
    if (user.role === 'pharmacist') {
        menuItems.push({ id: 'pharma_cart', label: 'PHARMACY BILLING', icon: ShoppingCart, path: '/portal' })
    }

    return (
        <nav className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-50 transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo / Capitals */}
                    <div className="flex items-center">
                        <span className="text-lg font-black tracking-widest text-slate-900 dark:text-slate-50">
                            KL VIRTUAL MED
                        </span>
                    </div>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center gap-2">
                        <Link
                            to="/"
                            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold tracking-wider transition text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                            <Home className="w-4 h-4" />
                            HOME
                        </Link>
                        {menuItems.map(item => {
                            const Icon = item.icon
                            const isCurrent = (item.path && location.pathname === item.path) || (item.id && activeTab === item.id && location.pathname === '/portal')
                            
                            return (
                                <Link
                                    key={item.id}
                                    to={item.path || '/portal'}
                                    onClick={() => item.id && setActiveTab(item.id)}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold tracking-wider transition ${isCurrent ? 'text-slate-900 dark:text-white font-black' : 'text-slate-600 dark:text-slate-400'} hover:bg-slate-100 dark:hover:bg-slate-800`}
                                >
                                    <Icon className="w-4 h-4" />
                                    {item.label}
                                </Link>
                            )
                        })}
                    </div>

                    {/* Desktop Controls */}
                    <div className="hidden md:flex items-center gap-4">
                        <button
                            onClick={toggleTheme}
                            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                        >
                            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-indigo-600" />}
                        </button>

                        <div className="flex flex-col items-end text-right">
                            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{user.name || user.username}</span>
                            <span className="text-[10px] tracking-widest font-black text-slate-400 uppercase">
                                {user.role}
                            </span>
                        </div>

                        <button
                            onClick={logout}
                            className="p-2 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/20 text-slate-400 hover:text-red-500 transition"
                        >
                            <LogOut className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Mobile Controls Right-aligned */}
                    <div className="md:hidden flex items-center gap-2">
                        <button
                            onClick={toggleTheme}
                            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                        >
                            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-indigo-600" />}
                        </button>
                        <button
                            onClick={() => setIsMenuOpen(true)}
                            className="p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                        >
                            <Menu className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Framer Motion Fullscreen Menu */}
            <AnimatePresence>
                {isMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="fixed inset-0 bg-white dark:bg-slate-950 z-[100] flex flex-col justify-between p-6 md:hidden"
                    >
                        <div className="flex justify-between items-center">
                            <span className="text-lg font-black tracking-widest text-slate-900 dark:text-slate-50">
                                KL VIRTUAL MED
                            </span>
                            <button
                                onClick={() => setIsMenuOpen(false)}
                                className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="flex flex-col gap-4 my-auto items-center">
                            <Link
                                to="/"
                                onClick={() => setIsMenuOpen(false)}
                                className="w-full max-w-sm flex items-center justify-center gap-3 py-4 rounded-2xl text-base font-bold tracking-widest transition text-slate-600 dark:text-slate-400 border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900"
                            >
                                <Home className="w-5 h-5" />
                                HOME
                            </Link>
                            {menuItems.map(item => {
                                const Icon = item.icon
                                const isCurrent = (item.path && location.pathname === item.path) || (item.id && activeTab === item.id && location.pathname === '/portal')

                                return (
                                    <Link
                                        key={item.id}
                                        to={item.path || '/portal'}
                                        onClick={() => {
                                            if (item.id) setActiveTab(item.id)
                                            setIsMenuOpen(false)
                                        }}
                                        className={`w-full max-w-sm flex items-center justify-center gap-3 py-4 rounded-2xl text-base font-bold tracking-widest transition ${isCurrent ? 'text-slate-900 dark:text-white font-black' : 'text-slate-600 dark:text-slate-400'} border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900`}
                                    >
                                        <Icon className="w-5 h-5" />
                                        {item.label}
                                    </Link>
                                )
                            })}
                        </div>

                        <div className="flex flex-col items-center gap-4 border-t border-slate-100 dark:border-slate-800 pt-6">
                            <div className="text-center">
                                <span className="block text-sm font-bold text-slate-800 dark:text-slate-200">{user.name || user.username}</span>
                                <span className="text-xs text-slate-400 uppercase tracking-widest font-black">{user.role}</span>
                            </div>
                            <button
                                onClick={() => {
                                    logout()
                                    setIsMenuOpen(false)
                                }}
                                className="w-full max-w-sm flex items-center justify-center gap-2 py-3 bg-red-50 dark:bg-red-950/20 text-red-600 font-bold rounded-2xl text-sm"
                            >
                                <LogOut className="w-4 h-4" /> LOG OUT
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    )
}
