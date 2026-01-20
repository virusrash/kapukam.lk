import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { api } from '../api';

import MessagesDrawer from './MessagesDrawer';

export default function Navbar() {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isMessagesOpen, setIsMessagesOpen] = useState(false);
    const { t, i18n } = useTranslation();
    const location = useLocation();

    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    const fetchUnreadCount = async () => {
        if (localStorage.getItem('token')) {
            try {
                const res = await api.get('/chat/unread-total');
                setUnreadCount(res.data.total);
            } catch (err) {
                console.error("Failed to fetch unread count", err);
            }
        }
    };

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };

        const checkAuth = () => {
            const token = localStorage.getItem('token');
            setIsAuthenticated(!!token);
            if (token) fetchUnreadCount();
        };

        checkAuth(); // Check on mount

        // Polling for unread count
        const interval = setInterval(fetchUnreadCount, 10000);

        window.addEventListener('scroll', handleScroll);
        window.addEventListener('auth-change', checkAuth); // Listen for login/logout

        return () => {
            clearInterval(interval);
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('auth-change', checkAuth);
        };
    }, []);

    const navLinks = [
        { path: '/', label: t('nav.home') },
        { path: '/pricing', label: t('nav.pricing') },
        { path: '/about', label: t('nav.about') },
        { path: '/contact', label: t('nav.contact') },
    ];

    const languages = [
        { code: 'en', label: 'EN', flag: '🇬🇧' },
        { code: 'si', label: 'සි', flag: '🇱🇰' },
        { code: 'ta', label: 'த', flag: '🇱🇰' },
    ];

    return (
        <motion.nav
            className={`navbar ${isScrolled ? 'scrolled' : ''}`}
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.5 }}
        >
            <div className="navbar-container">
                {/* Logo */}
                <Link to="/" className="navbar-logo">
                    <motion.span
                        animate={{ rotate: [0, 10, -10, 0] }}
                        transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                    >
                        💕
                    </motion.span>
                    <span>Kapukam</span>
                </Link>

                {/* Desktop Menu */}
                <ul className={`navbar-menu ${isMobileMenuOpen ? 'open' : ''}`}>
                    {navLinks.map((link) => (
                        <li key={link.path}>
                            <Link
                                to={link.path}
                                className={`navbar-link ${location.pathname === link.path ? 'active' : ''}`}
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                {link.label}
                            </Link>
                        </li>
                    ))}
                </ul>

                {/* Actions */}
                <div className="navbar-actions">
                    {/* Messages Icon (Only if authenticated) */}
                    {/* Messages Icon (Only if authenticated) */}
                    {isAuthenticated && (
                        <div style={{ display: 'flex', gap: '0.8rem' }}>
                            {/* Contact Admin - New Feature */}
                            <motion.button
                                onClick={async () => {
                                    try {
                                        const res = await api.get('/profiles/support/contact-id');
                                        const { admin_id, name, photo } = res.data;

                                        // Open messages drawer
                                        setIsMessagesOpen(true);

                                        // Dispatch event with full user details
                                        window.dispatchEvent(new CustomEvent('open-chat-with', {
                                            detail: {
                                                user: {
                                                    id: admin_id,
                                                    name: name || "Support Team",
                                                    photo: photo
                                                }
                                            }
                                        }));
                                    } catch (err) {
                                        console.error(err);
                                        alert("Support is currently offline.");
                                    }
                                }}
                                whileHover={{ scale: 1.1, backgroundColor: 'rgba(255, 107, 107, 0.1)' }}
                                whileTap={{ scale: 0.95 }}
                                style={{
                                    background: 'none',
                                    border: '1px solid rgba(255, 107, 107, 0.3)',
                                    borderRadius: '12px',
                                    padding: '0.5rem 1rem',
                                    color: '#ff6b6b',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    fontWeight: '700',
                                }}
                            >
                                <span>🎧</span>
                                <span className="hide-mobile">Support</span>
                            </motion.button>

                            <motion.button
                                onClick={() => setIsMessagesOpen(true)}
                                whileHover={{ scale: 1.1, backgroundColor: 'rgba(212, 175, 55, 0.1)' }}
                                whileTap={{ scale: 0.95 }}
                                style={{
                                    background: 'none',
                                    border: '1px solid rgba(212, 175, 55, 0.3)',
                                    borderRadius: '12px',
                                    padding: '0.5rem 1rem',
                                    color: 'var(--color-accent-gold)',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    fontWeight: '700',
                                    position: 'relative'
                                }}
                            >
                                <span>💬</span>
                                <span className="hide-mobile">Messages</span>
                                {unreadCount > 0 && (
                                    <motion.span
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        style={{
                                            position: 'absolute',
                                            top: '-8px',
                                            right: '-8px',
                                            background: '#ff4b2b',
                                            color: '#fff',
                                            fontSize: '0.7rem',
                                            padding: '2px 6px',
                                            borderRadius: '10px',
                                            minWidth: '18px',
                                            textAlign: 'center',
                                            boxShadow: '0 0 10px rgba(255, 75, 43, 0.5)',
                                            border: '2px solid #1a0a1e'
                                        }}
                                    >
                                        {unreadCount}
                                    </motion.span>
                                )}
                            </motion.button>
                        </div>
                    )}

                    {/* Language Switcher */}
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        {languages.map((lang) => (
                            <motion.button
                                key={lang.code}
                                onClick={() => i18n.changeLanguage(lang.code)}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                                style={{
                                    padding: '0.5rem 0.75rem',
                                    background: i18n.language === lang.code
                                        ? 'linear-gradient(135deg, #d4af37, #e8a4b8)'
                                        : 'rgba(255,255,255,0.1)',
                                    border: '1px solid rgba(255,255,255,0.2)',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    fontSize: '0.875rem',
                                    color: i18n.language === lang.code ? '#1a0a1e' : '#fff',
                                    fontWeight: 600,
                                }}
                            >
                                {lang.label}
                            </motion.button>
                        ))}
                    </div>

                    {/* Auth Buttons */}
                    {isAuthenticated ? (
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <Link to="/profile">
                                <motion.button
                                    className="btn btn-primary"
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                                >
                                    <span>👤</span>
                                    {t('nav.myProfile')}
                                </motion.button>
                            </Link>
                            <motion.button
                                onClick={() => {
                                    localStorage.removeItem('token');
                                    window.dispatchEvent(new Event('auth-change'));
                                    window.location.href = '/login';
                                }}
                                className="btn btn-secondary"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                            >
                                <span>🚪</span>
                                {t('nav.logout')}
                            </motion.button>
                        </div>
                    ) : (
                        <>
                            <Link to="/login">
                                <motion.button
                                    className="btn btn-secondary"
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    style={{ padding: '0.5rem 1rem' }}
                                >
                                    {t('nav.login')}
                                </motion.button>
                            </Link>
                            <Link to="/register">
                                <motion.button
                                    className="btn btn-primary"
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    style={{ padding: '0.5rem 1rem' }}
                                >
                                    {t('nav.register')}
                                </motion.button>
                            </Link>
                        </>
                    )}
                </div>

                {/* Mobile Menu Button */}
                <motion.button
                    className="mobile-menu-btn"
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    whileTap={{ scale: 0.9 }}
                >
                    {isMobileMenuOpen ? '✕' : '☰'}
                </motion.button>
            </div>

            <MessagesDrawer isOpen={isMessagesOpen} onClose={() => setIsMessagesOpen(false)} />
        </motion.nav>
    );
}
