import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../api';
import AdminLayout from '../components/AdminLayout';

export default function AdminReports() {
    const navigate = useNavigate();
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('pending');

    useEffect(() => {
        loadReports();
    }, [filter]);

    const loadReports = async () => {
        try {
            const response = await api.get(`/admin/reports?status_filter=${filter}`);
            setReports(response.data);
        } catch (error) {
            console.error('Failed to load reports:', error);
            if (error.response?.status === 403 || error.response?.status === 401) {
                alert('Admin access required');
                navigate('/login');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (reportId, newStatus) => {
        try {
            await api.put(`/admin/reports/${reportId}`, { status: newStatus });
            // Optimistic update
            setReports(reports.filter(r => r.id !== reportId || newStatus === filter)); // Remove from list if filter doesn't match, or refresh
            loadReports(); // Refresh to be safe
        } catch (error) {
            alert('Failed to update status: ' + (error.response?.data?.detail || error.message));
        }
    };

    const handleDeleteReportedUser = async (userId, userName) => {
        if (!window.confirm(`Delete reported user "${userName}"? This will permanently remove their account.`)) {
            return;
        }

        try {
            await api.delete(`/admin/users/${userId}`);
            alert('User deleted successfully');
            loadReports();
        } catch (error) {
            alert('Failed to delete user: ' + (error.response?.data?.detail || error.message));
        }
    };

    const handleViewProfile = (userId) => {
        navigate(`/profile/${userId}`);
    }

    if (loading) {
        return <AdminLayout><div style={{ display: 'flex', justifyContent: 'center', paddingTop: '2rem' }}>Loading reports...</div></AdminLayout>;
    }

    return (
        <AdminLayout>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>Report Management</h1>
                    <p style={{ color: 'var(--text-muted)' }}>{reports.length} {filter} reports</p>
                </div>

                {/* Filter Tabs */}
                <div style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', padding: '0.25rem', borderRadius: '12px' }}>
                    {['pending', 'reviewed', 'resolved'].map(status => (
                        <button
                            key={status}
                            onClick={() => setFilter(status)}
                            style={{
                                background: filter === status ? 'rgba(255,255,255,0.1)' : 'transparent',
                                color: filter === status ? '#fff' : 'var(--text-muted)',
                                border: 'none',
                                padding: '0.5rem 1rem',
                                borderRadius: '10px',
                                textTransform: 'capitalize',
                                cursor: 'pointer',
                                fontWeight: filter === status ? '600' : 'normal',
                                transition: 'all 0.2s'
                            }}
                        >
                            {status}
                        </button>
                    ))}
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
                <AnimatePresence>
                    {reports.map((report) => (
                        <motion.div
                            key={report.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            layout
                            className="glass"
                            style={{ padding: '1.5rem', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)' }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                <span style={{
                                    padding: '0.25rem 0.75rem',
                                    borderRadius: '20px',
                                    fontSize: '0.75rem',
                                    background: filter === 'pending' ? 'rgba(255, 107, 107, 0.1)' : 'rgba(79, 172, 254, 0.1)',
                                    color: filter === 'pending' ? '#ff6b6b' : '#4facfe',
                                    fontWeight: 'bold',
                                    textTransform: 'uppercase'
                                }}>
                                    {report.reason}
                                </span>
                                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                    {new Date(report.created_at).toLocaleDateString()}
                                </span>
                            </div>

                            <p style={{ marginBottom: '1.5rem', fontSize: '0.95rem', lineHeight: '1.5' }}>
                                "{report.description || 'No description provided'}"
                            </p>

                            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                                <div style={{ flex: 1, background: 'rgba(255,255,255,0.03)', padding: '0.75rem', borderRadius: '12px' }}>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>REPORTED</div>
                                    <div style={{ fontWeight: '500', color: '#ff6b6b' }}>{report.reported_user_name}</div>
                                </div>
                                <div style={{ flex: 1, background: 'rgba(255,255,255,0.03)', padding: '0.75rem', borderRadius: '12px' }}>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>REPORTER</div>
                                    <div style={{ fontWeight: '500' }}>{report.reporter_name}</div>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                                <button
                                    onClick={() => handleViewProfile(report.reported_user_id)}
                                    style={{
                                        padding: '0.75rem',
                                        borderRadius: '12px',
                                        background: 'rgba(255,255,255,0.05)',
                                        border: 'none',
                                        color: '#fff',
                                        cursor: 'pointer'
                                    }}
                                >
                                    View Profile
                                </button>

                                {report.status === 'pending' ? (
                                    <button
                                        onClick={() => handleUpdateStatus(report.id, 'reviewed')}
                                        style={{
                                            padding: '0.75rem',
                                            borderRadius: '12px',
                                            background: 'var(--color-primary)',
                                            border: 'none',
                                            color: '#fff',
                                            cursor: 'pointer',
                                            fontWeight: '600'
                                        }}
                                    >
                                        Mark Reviewed
                                    </button>
                                ) : report.status === 'reviewed' ? (
                                    <button
                                        onClick={() => handleUpdateStatus(report.id, 'resolved')}
                                        style={{
                                            padding: '0.75rem',
                                            borderRadius: '12px',
                                            background: '#00e676',
                                            border: 'none',
                                            color: '#000',
                                            cursor: 'pointer',
                                            fontWeight: '600'
                                        }}
                                    >
                                        Resolve
                                    </button>
                                ) : (
                                    <button disabled style={{ opacity: 0.5, border: 'none', background: 'transparent', color: 'var(--text-muted)' }}>
                                        Archived
                                    </button>
                                )}
                            </div>

                            {report.status !== 'resolved' && (
                                <button
                                    onClick={() => handleDeleteReportedUser(report.reported_user_id, report.reported_user_name)}
                                    style={{
                                        marginTop: '0.5rem',
                                        width: '100%',
                                        padding: '0.75rem',
                                        borderRadius: '12px',
                                        background: 'rgba(255, 59, 48, 0.1)',
                                        border: '1px solid rgba(255, 59, 48, 0.2)',
                                        color: '#ff6b6b',
                                        cursor: 'pointer'
                                    }}
                                >
                                    ⚠ Delete User Account
                                </button>
                            )}
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
            {reports.length === 0 && (
                <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.02)', borderRadius: '24px' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎉</div>
                    No {filter} reports found!
                </div>
            )}
        </AdminLayout>
    );
}
