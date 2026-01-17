import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { analyticsService } from '../services/taskService';
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Area, AreaChart } from 'recharts';

const Dashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [trends, setTrends] = useState(null);
    const [trendPeriod, setTrendPeriod] = useState('week');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchAnalytics = async () => {
            if (!user?.id) return;

            setIsLoading(true);
            setError(null);

            try {
                const [statsResponse, trendsResponse] = await Promise.all([
                    analyticsService.getUserStats(user.id),
                    analyticsService.getProductivityTrends(user.id, trendPeriod)
                ]);

                if (statsResponse.success) {
                    setStats(statsResponse.data);
                }
                if (trendsResponse.success) {
                    setTrends(trendsResponse.data);
                }
            } catch (err) {
                console.error('Analytics fetch error:', err);
                setError(true);
            } finally {
                setIsLoading(false);
            }
        };

        fetchAnalytics();
    }, [user?.id, trendPeriod]);

    const priorityColors = {
        Low: '#10b981',
        Medium: '#f59e0b',
        High: '#ef4444'
    };

    const pieChartData = stats ? [
        { name: 'Low', value: stats.priorityDistribution.Low, color: priorityColors.Low },
        { name: 'Medium', value: stats.priorityDistribution.Medium, color: priorityColors.Medium },
        { name: 'High', value: stats.priorityDistribution.High, color: priorityColors.High }
    ].filter(item => item.value > 0) : [];

    const StatCard = ({ title, value, subtitle, icon, gradient, delay = 0 }) => (
        <div
            className="card-hover p-6 animate-slide-up group"
            style={{ animationDelay: `${delay}s` }}
        >
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">{title}</p>
                    <p className="text-4xl font-bold text-white mt-2 tracking-tight">{value}</p>
                    {subtitle && (
                        <p className="text-sm text-gray-400 mt-2 flex items-center gap-1">
                            {subtitle}
                        </p>
                    )}
                </div>
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    {icon}
                </div>
            </div>
            {/* Animated border on hover */}
            <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-primary-500 to-accent-500 group-hover:w-full transition-all duration-500"></div>
        </div>
    );

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-[calc(100vh-100px)]">
                <div className="flex flex-col items-center gap-4">
                    <div className="relative">
                        <div className="w-16 h-16 border-4 border-primary-500/20 rounded-full"></div>
                        <div className="absolute inset-0 w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                    <p className="text-gray-400 font-medium">Loading your dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div>
            <div className="max-w-7xl mx-auto">

                {/* Header */}
                <div className="mb-10 animate-fade-in">
                    <div className="flex items-center gap-3 mb-2">
                        <span className="text-3xl">👋</span>
                        <h1 className="text-4xl font-bold text-white">
                            Welcome back, <span className="text-gradient">{user?.name?.split(' ')[0]}</span>
                        </h1>
                    </div>
                    <p className="text-gray-400 text-lg ml-12">Here's your productivity overview at a glance</p>
                </div>

                {/* Get Started Banner - Show when no data or error */}
                {(error || (!stats?.totalTasks && !isLoading)) && (
                    <div className="glass-strong p-8 mb-10 relative overflow-hidden animate-scale-in">
                        {/* Background decoration */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-primary-500/20 to-accent-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>

                        <div className="relative flex flex-col md:flex-row items-center gap-8 text-center md:text-left">
                            <div className="w-24 h-24 bg-gradient-to-br from-primary-500 to-accent-500 rounded-3xl flex items-center justify-center shadow-2xl shadow-primary-500/30 animate-float">
                                <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                            </div>
                            <div className="flex-1">
                                <h2 className="text-2xl font-bold text-white mb-2">Ready to Boost Your Productivity?</h2>
                                <p className="text-gray-400 mb-6 max-w-lg">
                                    Create your first task to start tracking progress and unlock powerful analytics insights!
                                </p>
                                <Link to="/tasks" className="btn-primary inline-flex items-center gap-2">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                    </svg>
                                    Create Your First Task
                                </Link>
                            </div>
                        </div>
                    </div>
                )}

                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
                    <StatCard
                        title="Total Tasks"
                        value={stats?.totalTasks || 0}
                        subtitle="All time"
                        gradient="from-primary-500 to-blue-600"
                        delay={0}
                        icon={
                            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                        }
                    />
                    <StatCard
                        title="Completed"
                        value={stats?.completed || 0}
                        subtitle={stats?.completionRate ? `${stats.completionRate}% rate` : 'Start completing!'}
                        gradient="from-emerald-500 to-teal-600"
                        delay={0.1}
                        icon={
                            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        }
                    />
                    <StatCard
                        title="In Progress"
                        value={stats?.inProgress || 0}
                        subtitle="Keep going!"
                        gradient="from-amber-500 to-orange-600"
                        delay={0.2}
                        icon={
                            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        }
                    />
                    <StatCard
                        title="Overdue"
                        value={stats?.overdue || 0}
                        subtitle={stats?.overdue > 0 ? 'Needs attention' : 'All on track!'}
                        gradient="from-red-500 to-rose-600"
                        delay={0.3}
                        icon={
                            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        }
                    />
                </div>

                {/* Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
                    {/* Priority Distribution */}
                    <div className="card p-6 animate-slide-up" style={{ animationDelay: '0.2s' }}>
                        <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                            <span className="w-2 h-2 bg-gradient-to-r from-primary-500 to-accent-500 rounded-full"></span>
                            Priority Distribution
                        </h3>
                        {pieChartData.length > 0 ? (
                            <ResponsiveContainer width="100%" height={280}>
                                <PieChart>
                                    <Pie
                                        data={pieChartData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={70}
                                        outerRadius={110}
                                        paddingAngle={4}
                                        dataKey="value"
                                        strokeWidth={0}
                                    >
                                        {pieChartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: 'rgba(15, 15, 23, 0.95)',
                                            border: '1px solid rgba(255,255,255,0.1)',
                                            borderRadius: '12px',
                                            color: '#fff',
                                            backdropFilter: 'blur(10px)'
                                        }}
                                    />
                                    <Legend
                                        formatter={(value) => <span className="text-gray-300 text-sm">{value}</span>}
                                        iconType="circle"
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-[280px] flex flex-col items-center justify-center text-gray-500">
                                <svg className="w-16 h-16 mb-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
                                </svg>
                                <p>Create tasks to see distribution</p>
                            </div>
                        )}
                    </div>

                    {/* Completion Progress */}
                    <div className="card p-6 animate-slide-up" style={{ animationDelay: '0.3s' }}>
                        <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                            <span className="w-2 h-2 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full"></span>
                            Completion Progress
                        </h3>
                        <div className="flex flex-col items-center justify-center h-[280px]">
                            <div className="relative w-44 h-44">
                                {/* Background circle */}
                                <svg className="w-full h-full -rotate-90">
                                    <circle
                                        cx="88"
                                        cy="88"
                                        r="76"
                                        stroke="rgba(255,255,255,0.05)"
                                        strokeWidth="14"
                                        fill="none"
                                    />
                                    {/* Progress circle */}
                                    <circle
                                        cx="88"
                                        cy="88"
                                        r="76"
                                        stroke="url(#progressGradient)"
                                        strokeWidth="14"
                                        fill="none"
                                        strokeLinecap="round"
                                        strokeDasharray={478}
                                        strokeDashoffset={478 - (478 * (stats?.completionRate || 0)) / 100}
                                        className="transition-all duration-1000 ease-out"
                                    />
                                    <defs>
                                        <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                            <stop offset="0%" stopColor="#10b981" />
                                            <stop offset="100%" stopColor="#14b8a6" />
                                        </linearGradient>
                                    </defs>
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <span className="text-5xl font-bold text-white">{stats?.completionRate || 0}%</span>
                                    <span className="text-sm text-gray-500 mt-1">Complete</span>
                                </div>
                            </div>
                            <p className="text-gray-400 mt-6 text-center">
                                <span className="text-emerald-400 font-semibold">{stats?.completed || 0}</span> of{' '}
                                <span className="text-white font-semibold">{stats?.totalTasks || 0}</span> tasks completed
                            </p>
                        </div>
                    </div>
                </div>

                {/* Productivity Trends */}
                <div className="card p-6 animate-slide-up" style={{ animationDelay: '0.4s' }}>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                            <span className="w-2 h-2 bg-gradient-to-r from-primary-500 to-accent-500 rounded-full"></span>
                            Productivity Trends
                        </h3>
                        <div className="flex items-center gap-2 bg-white/5 rounded-xl p-1">
                            {['day', 'week', 'month'].map((period) => (
                                <button
                                    key={period}
                                    onClick={() => setTrendPeriod(period)}
                                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${trendPeriod === period
                                        ? 'bg-white/10 text-white shadow-lg'
                                        : 'text-gray-400 hover:text-white'
                                        }`}
                                >
                                    {period === 'day' ? '24h' : period === 'week' ? '7 Days' : '30 Days'}
                                </button>
                            ))}
                        </div>
                    </div>

                    {trends?.trends?.length > 0 ? (
                        <ResponsiveContainer width="100%" height={320}>
                            <AreaChart data={trends.trends}>
                                <defs>
                                    <linearGradient id="colorCreated" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                <XAxis
                                    dataKey="label"
                                    stroke="#6b7280"
                                    tick={{ fill: '#6b7280', fontSize: 12 }}
                                    axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                                />
                                <YAxis
                                    stroke="#6b7280"
                                    tick={{ fill: '#6b7280', fontSize: 12 }}
                                    axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'rgba(15, 15, 23, 0.95)',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        borderRadius: '12px',
                                        color: '#fff',
                                        backdropFilter: 'blur(10px)'
                                    }}
                                />
                                <Legend
                                    formatter={(value) => <span className="text-gray-300 text-sm">{value}</span>}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="created"
                                    stroke="#0ea5e9"
                                    strokeWidth={2}
                                    fillOpacity={1}
                                    fill="url(#colorCreated)"
                                    name="Created"
                                />
                                <Area
                                    type="monotone"
                                    dataKey="completed"
                                    stroke="#10b981"
                                    strokeWidth={2}
                                    fillOpacity={1}
                                    fill="url(#colorCompleted)"
                                    name="Completed"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-[320px] flex flex-col items-center justify-center text-gray-500">
                            <svg className="w-16 h-16 mb-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                            </svg>
                            <p>No trend data available yet</p>
                        </div>
                    )}
                </div>

                {/* Quick Actions */}
                <div className="mt-10 flex flex-wrap gap-4 animate-fade-in">
                    <Link to="/tasks" className="btn-primary flex items-center gap-2 text-base px-6 py-3">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                        View All Tasks
                    </Link>
                    <Link to="/tasks" className="btn-secondary flex items-center gap-2 text-base px-6 py-3">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Create New Task
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
