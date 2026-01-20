import { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminLayout({ children }) {
    const navigate = useNavigate();
    const location = useLocation();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

    const menuItems = [
        { path: '/admin', icon: '📊', label: 'Dashboard', exact: true },
        { path: '/admin/users', icon: '👥', label: 'User Management' },
        { path: '/admin/reports', icon: '🚩', label: 'Reports' },
        { path: '/admin/logs', icon: '📜', label: 'System Logs' },
    ];

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'linear-gradient(135deg, #1a0a1e 0%, #2d1b3d 100%)', color: '#fff' }}>
            {/* Sidebar */}
            <motion.aside
                initial={{ width: 280 }}
                animate={{ width: isSidebarOpen ? 280 : 80 }}
                transition={{ duration: 0.3 }}
                style={{
                    background: 'rgba(255, 255, 255, 0.03)',
                    borderRight: '1px solid rgba(255, 255, 255, 0.05)',
                    backdropFilter: 'blur(20px)',
                    height: '100vh',
                    position: 'sticky',
                    top: 0,
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    zIndex: 50
                }}
            >
                {/* Logo Area */}
                <div style={{ padding: '2rem', display: 'flex', alignItems: 'center', gap: '1rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ fontSize: '2rem' }}>💕</div>
                    {isSidebarOpen && (
                        <motion.span
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            style={{ fontWeight: 'bold', fontSize: '1.2rem', background: 'var(--gradient-accent)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
                        >
                            SuperAdmin
                        </motion.span>
                    )}
                </div>

                {/* Navigation */}
                <nav style={{ padding: '1rem', flex: 1 }}>
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                        {menuItems.map((item) => {
                            const isActive = item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path);
                            return (
                                <li key={item.path} style={{ marginBottom: '0.5rem' }}>
                                    <NavLink
                                        to={item.path}
                                        style={{ textDecoration: 'none' }}
                                        end={item.exact}
                                    >
                                        <motion.div
                                            whileHover={{ backgroundColor: 'rgba(255,255,255,0.05)' }}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                padding: '1rem',
                                                borderRadius: '12px',
                                                backgroundColor: isActive ? 'rgba(212, 175, 55, 0.15)' : 'transparent',
                                                border: isActive ? '1px solid var(--color-accent-gold)' : '1px solid transparent',
                                                color: isActive ? 'var(--color-accent-gold)' : 'var(--text-secondary)',
                                                gap: '1rem',
                                                transition: 'all 0.2s'
                                            }}
                                        >
                                            <span style={{ fontSize: '1.5rem' }}>{item.icon}</span>
                                            {isSidebarOpen && (
                                                <motion.span
                                                    initial={{ opacity: 0 }}
                                                    animate={{ opacity: 1 }}
                                                    style={{ whiteSpace: 'nowrap' }}
                                                >
                                                    {item.label}
                                                </motion.span>
                                            )}
                                        </motion.div>
                                    </NavLink>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                {/* Footer Controls */}
                <div style={{ padding: '1rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                    <motion.button
                        onClick={() => navigate('/')}
                        whileHover={{ scale: 1.02, backgroundColor: 'rgba(255,255,255,0.05)' }}
                        style={{
                            width: '100%',
                            padding: '1rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '1rem',
                            background: 'transparent',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '12px',
                            color: 'var(--text-muted)',
                            cursor: 'pointer',
                            overflow: 'hidden'
                        }}
                    >
                        <span style={{ fontSize: '1.2rem' }}>🔚</span>
                        {isSidebarOpen && <span>Exit to Site</span>}
                    </motion.button>
                </div>
            </motion.aside>

            {/* Main Content Area */}
            <main style={{ flex: 1, padding: '2rem', overflowY: 'auto', height: '100vh', position: 'relative' }}>
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <button
                        onClick={toggleSidebar}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#fff',
                            fontSize: '1.5rem',
                            cursor: 'pointer',
                            opacity: 0.7
                        }}
                    >
                        ☰
                    </button>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <div style={{ padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.1)', borderRadius: '20px', fontSize: '0.9rem' }}>
                            Super Admin
                        </div>
                    </div>
                </header>

                <AnimatePresence mode="wait">
                    <motion.div
                        key={location.pathname}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                    >
                        {children}
                    </motion.div>
                </AnimatePresence>
            </main>
        </div>
    );
}
