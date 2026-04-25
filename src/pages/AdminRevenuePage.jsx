import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { CreditCard, FileText, TrendingUp, Calendar } from 'lucide-react'

export function AdminRevenuePage() {
    const [appointments, setAppointments] = useState([])
    const [totalRevenue, setTotalRevenue] = useState(0)
    const [chartData, setChartData] = useState([])
    const [loading, setLoading] = useState(false)

    const fetchData = async () => {
        setLoading(true)
        try {
            const { data, error } = await supabase
                .from('appointments')
                .select('*, doctor:doctor_id(name)')
                .order('date', { ascending: true })

            if (error) throw error

            setAppointments(data || [])

            // Calculate Metrics & Chart mappings
            let total = 0
            const dailyMap = {}

            data?.forEach(appt => {
                const amt = parseFloat(appt.amount || 0)
                total += amt

                const dateStr = appt.date
                if (dailyMap[dateStr]) {
                    dailyMap[dateStr] += amt
                } else {
                    dailyMap[dateStr] = amt
                }
            })

            setTotalRevenue(total)

            // Convert map to recharts compatible payload
            const formattedChart = Object.entries(dailyMap).map(([date, revenue]) => ({
                date,
                Revenue: revenue
            }))
            setChartData(formattedChart)

        } catch (err) {
            console.error('Error fetching revenue metrics:', err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [])

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 p-6 flex flex-col items-center">
            <div className="w-full max-w-5xl">

                {/* Header */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-10">
                    <div>
                        <h2 className="text-2xl font-black uppercase tracking-tight flex items-center gap-2 text-slate-900 dark:text-white">
                            <TrendingUp className="w-6 h-6 text-emerald-500" /> Revenue & Orders Dashboard
                        </h2>
                        <p className="text-slate-500 text-xs uppercase tracking-wider font-semibold mt-1">Financial Data Overviews</p>
                    </div>
                    <div className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 rounded-2xl flex items-center gap-2">
                        <CreditCard className="w-4 h-4" />
                        <span className="text-sm font-black">Total Revenue: Rs. {totalRevenue}</span>
                    </div>
                </div>

                {/* Recharts Area Diagram */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm mb-10">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-6 flex items-center gap-2">
                        <Calendar className="w-4 h-4" /> Daily Yield Analytics
                    </h3>
                    <div className="h-64 w-full text-xs">
                        {chartData.length === 0 ? (
                            <p className="text-center py-20 text-slate-400">Not enough invoice data for analysis.</p>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={chartData}>
                                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                                    <XAxis dataKey="date" stroke="#94a3b8" />
                                    <YAxis stroke="#94a3b8" />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: '#1e293b',
                                            color: '#f8fafc',
                                            borderRadius: '12px',
                                            border: 'none',
                                            fontWeight: 'bold'
                                        }}
                                        itemStyle={{ color: '#10b981' }}
                                    />
                                    <Area type="monotone" dataKey="Revenue" stroke="#10b981" fill="#10b981" fillOpacity={0.1} strokeWidth={2} />
                                </AreaChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>

                {/* Orders Log */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-6">
                    <h3 className="text-sm font-bold uppercase tracking-wider mb-6 flex items-center gap-2">
                        <FileText className="w-4 h-4 text-slate-600" /> Appointment Transactions
                    </h3>

                    {loading ? (
                        <p className="text-center py-10 text-slate-400 text-xs">Loading operational books...</p>
                    ) : appointments.length === 0 ? (
                        <p className="text-center py-10 text-slate-400 text-xs">No transactions compiled.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse text-xs">
                                <thead>
                                    <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                                        <th className="py-3 px-4">Date</th>
                                        <th className="py-3 px-4">Doctor</th>
                                        <th className="py-3 px-4">Patient Name</th>
                                        <th className="py-3 px-4">Slot</th>
                                        <th className="py-3 px-4 text-right">Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50">
                                    {appointments.map(appt => (
                                        <tr key={appt.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/20 transition">
                                            <td className="py-3 px-4 text-slate-500 font-medium">{appt.date}</td>
                                            <td className="py-3 px-4 font-semibold">{appt.doctor?.name || 'Assigned Specialist'}</td>
                                            <td className="py-3 px-4 font-semibold">{appt.booked_for_name || 'Anonymous'}</td>
                                            <td className="py-3 px-4 text-slate-500">{appt.time_slot}</td>
                                            <td className="py-3 px-4 text-right font-bold text-emerald-600">Rs. {appt.amount}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

            </div>
        </div>
    )
}
