import { useAuth } from '../context/AuthContext'
import { Navigate, useLocation } from 'react-router-dom'

export function ProtectedRoute({ children, allowedRoles }) {
    const { user } = useAuth()
    const location = useLocation()

    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-slate-900 text-white p-4">
                <h1 className="text-4xl font-bold text-red-500 mb-4">Access Denied</h1>
                <p className="text-slate-300 mb-6 text-center max-w-md">
                    You do not have the required permissions to access this page. 
                    Please contact the administrator if you believe this is an error.
                </p>
                <button 
                    onClick={() => window.history.back()} 
                    className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 transition duration-300 rounded-lg font-medium"
                >
                    Go Back
                </button>
            </div>
        )
    }

    return children
}
