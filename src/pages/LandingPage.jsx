import { Link } from 'react-router-dom'
import { Award, Clock, Shield, Sun, Moon, ArrowRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export function LandingPage() {
    const { user, theme, toggleTheme } = useAuth()

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-300 font-sans">
            {/* Landing Navbar */}
            <nav className="border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <span className="text-lg font-black tracking-widest text-slate-900 dark:text-slate-50">
                        KLU HOSPITALS
                    </span>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={toggleTheme}
                            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                        >
                            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-indigo-600" />}
                        </button>

                        {user ? (
                            <Link
                                to="/portal"
                                className="px-4 py-2 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-900 rounded-xl text-xs font-bold tracking-widest transition shadow-sm"
                            >
                                PORTAL
                            </Link>
                        ) : (
                            <Link
                                to="/login"
                                className="px-4 py-2 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-900 rounded-xl text-xs font-bold tracking-widest transition shadow-sm"
                            >
                                SIGN IN
                            </Link>
                        )}
                    </div>
                </div>
            </nav>

            {/* Hero Section with BG */}
            <div className="relative py-32 sm:py-48 flex items-center justify-center bg-cover bg-center" style={{ backgroundImage: "linear-gradient(to right, rgba(15, 23, 42, 0.95), rgba(15, 23, 42, 0.7)), url('https://www.kluniversity.in/blog/images/best-engineering-university.jpg')" }}>
                <div className="max-w-4xl mx-auto px-4 text-center relative z-10 text-white">
                    <span className="text-xs font-bold tracking-widest uppercase bg-white/10 px-3 py-1 border border-white/20 rounded-full">
                        ADVANCED CLINICAL SERVICES
                    </span>
                    <h1 className="mt-6 text-3xl sm:text-5xl font-black tracking-tight leading-tight uppercase">
                        Smarter Healthcare Schedules <br/> For The Modern Patient
                    </h1>
                    <p className="mt-6 text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
                        Precision treatment protocols powered by KLU institutional support mechanisms. Book priority clinic appointments with industry experts.
                    </p>

                    <div className="mt-8 flex justify-center">
                        <Link
                            to="/login"
                            className="px-6 py-3 bg-white hover:bg-slate-100 text-slate-950 text-xs font-bold tracking-widest rounded-xl transition flex items-center gap-2 shadow-lg"
                        >
                            GET STARTED <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </div>
            </div>

            {/* Content / About Sections */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-24">
                
                {/* About 1 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                    <div className="order-2 md:order-1">
                        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 tracking-widest uppercase block mb-2">FOUNDATIONAL EXCELLENCE</span>
                        <h2 className="text-2xl font-extrabold tracking-tight mb-4 text-slate-900 dark:text-white uppercase">World-Class Infrastructure</h2>
                        <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-4">
                            Harnessing years of academic breakthroughs, KLU Hospitals deliver uncompromised administrative workflows for continuous optimization across critical healthcare channels.
                        </p>
                        <ul className="space-y-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                            <li className="flex items-center gap-2">✔ 24/7 Priority Emergency Management</li>
                            <li className="flex items-center gap-2">✔ Digitized Automated Billing Pipelines</li>
                        </ul>
                    </div>
                    <div className="order-1 md:order-2 rounded-2xl overflow-hidden shadow-md">
                        <img src="https://www.kluniversity.in/skill-development/images/AboutKL.jpg" alt="About KLU" className="w-full h-64 object-cover hover:scale-105 transition duration-500" />
                    </div>
                </div>

                {/* About 2 (Doctors) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                    <div className="rounded-2xl overflow-hidden shadow-md">
                        <img src="https://cdn.prod.website-files.com/66bd394eedeb9d6ee29898c6/682f5450a046c241920c1e6f_Three%20doctors%20standing%20side%20by%20side%2C%20crossing%20their%20arms.jpg" alt="Doctors" className="w-full h-64 object-cover hover:scale-105 transition duration-500" />
                    </div>
                    <div>
                        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 tracking-widest uppercase block mb-2">QUALIFIED PROFESSIONALS</span>
                        <h2 className="text-2xl font-extrabold tracking-tight mb-4 text-slate-900 dark:text-white uppercase">Meet Our Board Certified Staff</h2>
                        <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-4">
                            Our team unites distinguished researchers and seasoned practitioners ensuring comprehensive diagnostics across standard specialties.
                        </p>
                        <Link to="/login" className="text-xs font-bold tracking-wider text-slate-900 dark:text-slate-100 flex items-center gap-1 hover:underline">
                            RESERVE A CONSULTATION <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </div>

                {/* Feature Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-12">
                    <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm text-center">
                        <Clock className="w-6 h-6 mx-auto mb-4 text-slate-700 dark:text-slate-300" />
                        <h3 className="text-sm font-bold uppercase tracking-wider mb-2">Automated Booking</h3>
                        <p className="text-slate-500 text-xs leading-relaxed">Fast-track secure schedules minimizing clinic delays.</p>
                    </div>

                    <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm text-center">
                        <Award className="w-6 h-6 mx-auto mb-4 text-slate-700 dark:text-slate-300" />
                        <h3 className="text-sm font-bold uppercase tracking-wider mb-2">Verified Pharmacy</h3>
                        <p className="text-slate-500 text-xs leading-relaxed">Direct in-app fulfillment parameters for quick dispatch.</p>
                    </div>

                    <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm text-center">
                        <Shield className="w-6 h-6 mx-auto mb-4 text-slate-700 dark:text-slate-300" />
                        <h3 className="text-sm font-bold uppercase tracking-wider mb-2">Compliant Framework</h3>
                        <p className="text-slate-500 text-xs leading-relaxed">Rigorous safety standards preserving administrative protocols.</p>
                    </div>
                </div>

                {/* Final Banner */}
                <div className="rounded-2xl overflow-hidden relative h-64 flex items-center justify-center bg-cover bg-center" style={{ backgroundImage: "linear-gradient(to top, rgba(0,0,0,0.8), rgba(0,0,0,0.3)), url('https://in8cdn.npfs.co/uploads/template/5722/1729/publish/images/klu.jpg?1765863037')" }}>
                    <div className="text-center text-white z-10 px-4">
                        <h2 className="text-xl sm:text-3xl font-extrabold uppercase tracking-widest">Experience Elite Care</h2>
                        <Link to="/login" className="mt-4 inline-block px-6 py-3 bg-white text-slate-950 font-bold tracking-wider text-xs rounded-xl shadow-md">REGISTER NOW</Link>
                    </div>
                </div>

            </div>

            {/* Extended Footer */}
            <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 py-12 transition-colors duration-300">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
                    <div>
                        <span className="text-base font-black tracking-widest text-white block mb-4 uppercase">KLU HOSPITALS</span>
                        <p className="text-xs leading-relaxed">Pioneering medical interventions coupled with optimized virtual administration infrastructure.</p>
                    </div>
                    <div>
                        <span className="text-xs font-bold text-slate-200 tracking-wider block mb-4 uppercase">SPECIALTIES</span>
                        <ul className="space-y-2 text-xs">
                            <li>Cardiology Diagnostics</li>
                            <li>Pediatric Services</li>
                            <li>Internal Medicine</li>
                            <li>Orthopedic Surgery</li>
                        </ul>
                    </div>
                    <div>
                        <span className="text-xs font-bold text-slate-200 tracking-wider block mb-4 uppercase">SUPPORT</span>
                        <ul className="space-y-2 text-xs">
                            <li>Helpdesk Center</li>
                            <li>Patient Guides</li>
                            <li>Privacy Metrics</li>
                            <li>Compliance Rules</li>
                        </ul>
                    </div>
                    <div>
                        <span className="text-xs font-bold text-slate-200 tracking-wider block mb-4 uppercase">CONTACT</span>
                        <p className="text-xs leading-relaxed">
                            Green Fields, Vaddeswaram,<br/>
                            Guntur District, Andhra Pradesh. <br/>
                            India — 522502.
                        </p>
                    </div>
                </div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-[10px] text-slate-600 mt-12 pt-6 border-t border-slate-800 tracking-wider uppercase font-bold">
                    &copy; 2026 KLU Medical Center. ALL RIGHTS RESERVED.
                </div>
            </footer>
        </div>
    )
}
