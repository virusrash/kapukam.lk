import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../api';
import AdminLayout from '../components/AdminLayout';
import UserDetailsModal from '../components/UserDetailsModal';
import ConfirmationModal from '../components/ConfirmationModal';

export default function AdminUsers() {
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedUser, setSelectedUser] = useState(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);

    // Modal State
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        type: 'info',
        title: '',
        message: '',
        showInput: false,
        inputPlaceholder: '',
        onConfirm: null
    });

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        try {
            const response = await api.get('/admin/users');
            setUsers(response.data);
        } catch (error) {
            console.error('Failed to load users:', error);
            if (error.response?.status === 403 || error.response?.status === 401) {
                alert('Admin access required');
                navigate('/login');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleViewDetails = async (userId) => {
        try {
            const response = await api.get(`/admin/users/${userId}/details`);
            setSelectedUser(response.data);
            setShowDetailsModal(true);
        } catch (error) {
            alert('Failed to load user details');
        }
    };

    // Action Handlers using Modal
    const initiateDelete = (user) => {
        setConfirmModal({
            isOpen: true,
            type: 'danger',
            title: 'Delete User',
            message: `Are you sure you want to PERMANENTLY DELETE user "${user.full_name}"? This action cannot be undone.`,
            confirmText: 'Delete',
            onConfirm: () => executeDelete(user.id)
        });
    };

    const executeDelete = async (userId) => {
        try {
            await api.delete(`/admin/users/${userId}`);
            // Success feedback could be a toast, but user asked for process to happen.
            setConfirmModal({ ...confirmModal, isOpen: false });
            loadUsers(); // Refresh list
        } catch (error) {
            alert('Failed to delete user: ' + (error.response?.data?.detail || error.message));
        }
    };

    const initiateToggleStatus = (user) => {
        const isBanning = user.is_active;
        setConfirmModal({
            isOpen: true,
            type: isBanning ? 'danger' : 'success',
            title: isBanning ? 'Ban User' : 'Activate User',
            message: `Are you sure you want to ${isBanning ? 'BAN' : 'ACTIVATE'} user "${user.full_name}"?`,
            confirmText: isBanning ? 'Ban User' : 'Activate',
            onConfirm: () => executeToggleStatus(user)
        });
    };

    const executeToggleStatus = async (user) => {
        try {
            await api.put(`/admin/users/${user.id}/status`, { is_active: !user.is_active });

            // Optimistic update
            setUsers(users.map(u => u.id === user.id ? { ...u, is_active: !user.is_active } : u));
            if (selectedUser && selectedUser.id === user.id) {
                setSelectedUser({ ...selectedUser, is_active: !user.is_active });
            }
            setConfirmModal({ ...confirmModal, isOpen: false });
        } catch (error) {
            alert(`Failed to update status: ` + (error.response?.data?.detail || error.message));
        }
    };

    const initiateChangePassword = (user) => {
        setConfirmModal({
            isOpen: true,
            type: 'warning',
            title: 'Change Password',
            message: `Enter a new password for user "${user.full_name}":`,
            confirmText: 'Update Password',
            showInput: true,
            inputPlaceholder: 'New Password',
            onConfirm: (newPassword) => executeChangePassword(user.id, newPassword)
        });
    };

    const executeChangePassword = async (userId, newPassword) => {
        if (!newPassword) return;
        try {
            await api.put(`/admin/users/${userId}/password`, { new_password: newPassword });
            setConfirmModal({ ...confirmModal, isOpen: false });
            alert('Password changed successfully');
        } catch (error) {
            alert('Failed to change password: ' + (error.response?.data?.detail || error.message));
        }
    };

    const filteredUsers = users.filter(user =>
        user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return <AdminLayout><div style={{ display: 'flex', justifyContent: 'center', paddingTop: '2rem' }}>Loading users...</div></AdminLayout>;
    }

    return (
        <AdminLayout>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>User Management</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Total {users.length} registered users</p>
                </div>

                {/* Search */}
                <div className="glass" style={{ padding: '0.5rem 1rem', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '0.5rem', width: '300px' }}>
                    <span>🔍</span>
                    <input
                        type="text"
                        placeholder="Search users..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#fff',
                            width: '100%',
                            outline: 'none'
                        }}
                    />
                </div>
            </div>

            {/* Users Table */}
            <div className="glass" style={{ borderRadius: '24px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ background: 'rgba(255,255,255,0.05)', textAlign: 'left' }}>
                            <th style={{ padding: '1.5rem', fontWeight: '600', color: 'var(--text-muted)' }}>User</th>
                            <th style={{ padding: '1.5rem', fontWeight: '600', color: 'var(--text-muted)' }}>Status</th>
                            <th style={{ padding: '1.5rem', fontWeight: '600', color: 'var(--text-muted)' }}>Role</th>
                            <th style={{ padding: '1.5rem', fontWeight: '600', color: 'var(--text-muted)' }}>Registered</th>
                            <th style={{ padding: '1.5rem', fontWeight: '600', color: 'var(--text-muted)', textAlign: 'right' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <AnimatePresence>
                            {filteredUsers.map((user) => (
                                <motion.tr
                                    key={user.id}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}
                                >
                                    <td style={{ padding: '1rem 1.5rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                            <div style={{ position: 'relative' }}>
                                                <img
                                                    src={user.photo || 'https://via.placeholder.com/50'}
                                                    alt={user.full_name}
                                                    style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
                                                />
                                                <div style={{
                                                    position: 'absolute',
                                                    bottom: 0,
                                                    right: 0,
                                                    width: 10,
                                                    height: 10,
                                                    borderRadius: '50%',
                                                    background: user.is_active ? '#00e676' : '#ff3b30',
                                                    border: '2px solid #1a0a1e'
                                                }} />
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: '500' }}>{user.full_name}</div>
                                                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{user.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ padding: '1rem 1.5rem' }}>
                                        <span style={{
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '20px',
                                            fontSize: '0.85rem',
                                            background: user.is_active ? 'rgba(0, 230, 118, 0.1)' : 'rgba(255, 59, 48, 0.1)',
                                            color: user.is_active ? '#00e676' : '#ff3b30'
                                        }}>
                                            {user.is_active ? 'Active' : 'Banned'}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1rem 1.5rem' }}>
                                        <span style={{ textTransform: 'capitalize', color: 'var(--text-secondary)' }}>{user.role}</span>
                                    </td>
                                    <td style={{ padding: '1rem 1.5rem', color: 'var(--text-muted)' }}>
                                        {new Date(user.created_at).toLocaleDateString()}
                                    </td>
                                    <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.5rem' }}>
                                            <button
                                                onClick={() => handleViewDetails(user.id)}
                                                title="View Details"
                                                style={{
                                                    background: 'rgba(79, 172, 254, 0.1)',
                                                    border: 'none',
                                                    fontSize: '1.2rem',
                                                    cursor: 'pointer',
                                                    opacity: 0.8,
                                                    padding: '0.4rem',
                                                    borderRadius: '8px',
                                                    color: '#4facfe'
                                                }}
                                            >
                                                👁️
                                            </button>

                                            {user.role !== 'super_admin' && (
                                                <>
                                                    <button
                                                        onClick={() => initiateToggleStatus(user)}
                                                        title={user.is_active ? 'Ban User' : 'Activate User'}
                                                        style={{
                                                            background: 'transparent',
                                                            border: 'none',
                                                            fontSize: '1.2rem',
                                                            cursor: 'pointer',
                                                            opacity: 0.7,
                                                            transition: 'opacity 0.2s',
                                                            padding: '0.4rem'
                                                        }}
                                                    >
                                                        {user.is_active ? '🚫' : '✅'}
                                                    </button>

                                                    <button
                                                        onClick={() => initiateChangePassword(user)}
                                                        title="Change Password"
                                                        style={{
                                                            background: 'transparent',
                                                            border: 'none',
                                                            fontSize: '1.2rem',
                                                            cursor: 'pointer',
                                                            opacity: 0.7,
                                                            padding: '0.4rem'
                                                        }}
                                                    >
                                                        🔑
                                                    </button>
                                                    <button
                                                        onClick={() => initiateDelete(user)}
                                                        title="Delete User"
                                                        style={{
                                                            background: 'transparent',
                                                            border: 'none',
                                                            fontSize: '1.2rem',
                                                            cursor: 'pointer',
                                                            opacity: 0.7,
                                                            color: '#ff3b30',
                                                            padding: '0.4rem'
                                                        }}
                                                    >
                                                        🗑️
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </motion.tr>
                            ))}
                        </AnimatePresence>
                    </tbody>
                </table>
                {filteredUsers.length === 0 && (
                    <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                        No users found
                    </div>
                )}
            </div>

            <AnimatePresence>
                {showDetailsModal && selectedUser && (
                    <UserDetailsModal
                        isOpen={showDetailsModal}
                        onClose={() => setShowDetailsModal(false)}
                        user={selectedUser}
                    />
                )}
            </AnimatePresence>

            {/* Confirmation Modal */}
            <AnimatePresence>
                {confirmModal.isOpen && (
                    <ConfirmationModal
                        isOpen={confirmModal.isOpen}
                        onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
                        onConfirm={confirmModal.onConfirm}
                        title={confirmModal.title}
                        message={confirmModal.message}
                        type={confirmModal.type}
                        confirmText={confirmModal.confirmText}
                        showInput={confirmModal.showInput}
                        inputPlaceholder={confirmModal.inputPlaceholder}
                    />
                )}
            </AnimatePresence>
        </AdminLayout>
    );
}
