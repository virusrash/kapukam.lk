import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../api';
import AdminLayout from '../components/AdminLayout';
import AnalyticsCharts from '../components/AnalyticsCharts';

export default function AdminDashboard() {
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [analyticsData, setAnalyticsData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [statsRes, analyticsRes] = await Promise.all([
                api.get('/admin/stats'),
                api.get('/admin/stats/analytics')
            ]);
            setStats(statsRes.data);
            setAnalyticsData(analyticsRes.data);
        } catch (error) {
            console.error('Failed to load dashboard data:', error);
            if (error.response?.status === 403 || error.response?.status === 401) {
                // alert('Admin access required'); // Removed alert
                navigate('/login');
            }
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <AdminLayout>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '80vh' }}>
                    <motion.div
                        animate={{ rotate: 360, scale: [1, 1.2, 1] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                        style={{ fontSize: '3rem' }}
                    >
                        ⚡
                    </motion.div>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            {/* Dashboard Header */}
            <div style={{ marginBottom: '3rem', position: 'relative' }}>
                <div style={{
                    position: 'absolute', top: -50, left: -50, width: 200, height: 200,
                    background: '#667eea', filter: 'blur(80px)', opacity: 0.15, borderRadius: '50%'
                }} />

                <h1 style={{
                    fontSize: '2.5rem',
                    fontWeight: '800',
                    background: 'linear-gradient(to right, #fff, #a5b4fc)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    marginBottom: '0.5rem'
                }}>
                    Super Admin Console
                </h1>
                <p style={{ color: 'rgba(255,255,255,0.6)' }}>
                    Real-time monitoring and management overview
                </p>
            </div>

            {/* Stats Grid */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '1.5rem',
                marginBottom: '3rem'
            }}>
                <StatsCard
                    title="Total Population"
                    value={stats?.total_users || 0}
                    icon="👥"
                    color="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                />
                <StatsCard
                    title="Grooms"
                    value={stats?.male_count || 0}
                    icon="🤵"
                    color="linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"
                />
                <StatsCard
                    title="Brides"
                    value={stats?.female_count || 0}
                    icon="👰"
                    color="linear-gradient(135deg, #fa709a 0%, #fee140 100%)"
                />
                <StatsCard
                    title="Reports Pending"
                    value={stats?.pending_reports || 0}
                    icon="⚠️"
                    color="linear-gradient(135deg, #ff9a9e 0%, #fecfef 99%, #feada6 100%)"
                    isAlert={stats?.pending_reports > 0}
                    onClick={() => navigate('/admin/reports')}
                />
            </div>

            {/* Analytics Section */}
            <div style={{
                background: 'rgba(255, 255, 255, 0.03)',
                backdropFilter: 'blur(20px)',
                borderRadius: '24px',
                padding: '2rem',
                border: '1px solid rgba(255,255,255,0.05)',
                marginBottom: '3rem'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Activity & Demographics</h2>
                    <div style={{ padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '12px', fontSize: '0.9rem', color: '#a5b4fc' }}>
                        Last 7 Days
                    </div>
                </div>
                <AnalyticsCharts data={analyticsData} />
            </div>

            {/* Quick Actions Grid */}
            <div style={{ marginBottom: '2rem' }}>
                <h3 style={{ fontSize: '1.2rem', color: 'rgba(255,255,255,0.7)', marginBottom: '1.5rem' }}>Management Tools</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                    <QuickAction
                        icon="👥"
                        title="User Manager"
                        subtitle="View, Edit, Ban"
                        color="#4facfe"
                        onClick={() => navigate('/admin/users')}
                    />
                    <QuickAction
                        icon="🛡️"
                        title="Reports Center"
                        subtitle="Content Moderation"
                        color="#ff6b6b"
                        badge={stats?.pending_reports}
                        onClick={() => navigate('/admin/reports')}
                    />
                    <QuickAction
                        icon="📋"
                        title="System Logs"
                        subtitle="Audit Trails"
                        color="#a8edea"
                        onClick={() => navigate('/admin/logs')}
                    />
                    {/* Placeholder for future features */}
                    <QuickAction
                        icon="⚙️"
                        title="Settings"
                        subtitle="Configuration"
                        color="#e0c3fc"
                        onClick={() => alert("Settings module in development")}
                    />
                </div>
            </div>
        </AdminLayout >
    );
}

function StatsCard({ title, value, icon, color, isAlert, onClick }) {
    return (
        <motion.div
            whileHover={{ y: -5, boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }}
            onClick={onClick}
            style={{
                background: 'rgba(255, 255, 255, 0.03)',
                backdropFilter: 'blur(20px)',
                borderRadius: '24px',
                padding: '1.5rem',
                border: isAlert ? '1px solid rgba(255, 59, 48, 0.3)' : '1px solid rgba(255,255,255,0.05)',
                cursor: onClick ? 'pointer' : 'default',
                position: 'relative',
                overflow: 'hidden'
            }}
        >
            <div style={{
                position: 'absolute', top: 0, left: 0, width: '100%', height: '4px',
                background: color
            }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div>
                    <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem', marginBottom: '0.25rem' }}>{title}</div>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{value}</div>
                </div>
                <div style={{
                    fontSize: '2rem',
                    opacity: 0.8,
                    background: 'rgba(255,255,255,0.05)',
                    width: '50px', height: '50px', borderRadius: '14px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                    {icon}
                </div>
            </div>

            {isAlert && (
                <div style={{
                    fontSize: '0.8rem', color: '#ff6b6b', display: 'flex', alignItems: 'center', gap: '5px'
                }}>
                    <span>●</span> Action Required
                </div>
            )}
        </motion.div>
    );
}

function QuickAction({ icon, title, subtitle, color, badge, onClick }) {
    return (
        <motion.button
            whileHover={{ scale: 1.02, background: 'rgba(255,255,255,0.06)' }}
            whileTap={{ scale: 0.98 }}
            onClick={onClick}
            style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255,255,255,0.05)',
                borderRadius: '20px',
                padding: '1.5rem',
                textAlign: 'left',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
                position: 'relative',
                width: '100%'
            }}
        >
            {badge > 0 && (
                <div style={{
                    position: 'absolute', top: '10px', right: '10px',
                    background: '#ff6b6b', color: '#fff',
                    fontSize: '0.75rem', fontWeight: 'bold',
                    padding: '2px 8px', borderRadius: '10px'
                }}>
                    {badge}
                </div>
            )}

            <div style={{ fontSize: '1.8rem', color: color }}>{icon}</div>
            <div>
                <div style={{ color: '#fff', fontWeight: '600', fontSize: '1.1rem' }}>{title}</div>
                <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem' }}>{subtitle}</div>
            </div>
        </motion.button>
    );
}
