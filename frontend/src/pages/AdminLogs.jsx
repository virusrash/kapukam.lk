import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../api';
import AdminLayout from '../components/AdminLayout';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function AdminLogs() {
    const navigate = useNavigate();
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadLogs();
    }, []);

    const loadLogs = async () => {
        try {
            const response = await api.get('/admin/logs');
            setLogs(response.data);
        } catch (error) {
            console.error('Failed to load logs:', error);
            if (error.response?.status === 403 || error.response?.status === 401) {
                alert('Admin access required');
                navigate('/login');
            }
        } finally {
            setLoading(false);
        }
    };

    const downloadPDF = () => {
        try {
            const doc = new jsPDF();

            // Title
            doc.setFontSize(20);
            doc.setTextColor(40, 40, 40);
            doc.text("System Audit Log", 14, 22);

            doc.setFontSize(10);
            doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);

            // Table
            const tableColumn = ["Date", "Admin", "Action", "Details"];
            const tableRows = [];

            logs.forEach(log => {
                const logData = [
                    new Date(log.created_at).toLocaleString(),
                    log.admin_name,
                    log.action,
                    log.details
                ];
                tableRows.push(logData);
            });

            autoTable(doc, {
                head: [tableColumn],
                body: tableRows,
                startY: 40,
                theme: 'grid',
                styles: { fontSize: 8 },
                headStyles: { fillColor: [66, 66, 66] }
            });

            doc.save(`system_logs_${new Date().toISOString().slice(0, 10)}.pdf`);
        } catch (error) {
            console.error('PDF Error:', error);
            alert('PDF Generation failed');
        }
    };

    if (loading) {
        return <AdminLayout><div style={{ display: 'flex', justifyContent: 'center', paddingTop: '2rem' }}>Loading logs...</div></AdminLayout>;
    }

    return (
        <AdminLayout>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>System Logs</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Monitor administrative actions</p>
                </div>

                <button
                    onClick={downloadPDF}
                    style={{
                        padding: '0.8rem 1.5rem',
                        background: 'linear-gradient(135deg, #00C853 0%, #B2FF59 100%)',
                        border: 'none',
                        borderRadius: '12px',
                        color: '#000',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        boxShadow: '0 4px 15px rgba(0, 200, 83, 0.3)'
                    }}
                >
                    <span>📄</span> Download PDF Report
                </button>
            </div>

            <div className="glass" style={{ borderRadius: '24px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ background: 'rgba(255,255,255,0.05)', textAlign: 'left' }}>
                            <th style={{ padding: '1.5rem', fontWeight: '600', color: 'var(--text-muted)', width: '20%' }}>Date</th>
                            <th style={{ padding: '1.5rem', fontWeight: '600', color: 'var(--text-muted)', width: '15%' }}>Admin</th>
                            <th style={{ padding: '1.5rem', fontWeight: '600', color: 'var(--text-muted)', width: '15%' }}>Action</th>
                            <th style={{ padding: '1.5rem', fontWeight: '600', color: 'var(--text-muted)' }}>Details</th>
                        </tr>
                    </thead>
                    <tbody>
                        {logs.map((log) => (
                            <motion.tr
                                key={log.id}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}
                            >
                                <td style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)' }}>
                                    {new Date(log.created_at).toLocaleString()}
                                </td>
                                <td style={{ padding: '1rem 1.5rem', fontWeight: '500' }}>
                                    {log.admin_name}
                                </td>
                                <td style={{ padding: '1rem 1.5rem' }}>
                                    <span style={{
                                        padding: '0.25rem 0.75rem',
                                        borderRadius: '6px',
                                        fontSize: '0.8rem',
                                        background: 'rgba(255,255,255,0.1)',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        fontFamily: 'monospace'
                                    }}>
                                        {log.action}
                                    </span>
                                </td>
                                <td style={{ padding: '1rem 1.5rem', color: 'var(--text-muted)' }}>
                                    {log.details}
                                </td>
                            </motion.tr>
                        ))}
                    </tbody>
                </table>
                {logs.length === 0 && (
                    <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                        No logs recorded yet.
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
