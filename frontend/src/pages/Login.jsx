import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import FloatingHearts from '../components/FloatingHearts';
import { api } from '../api';

export default function Login() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    // ... rest of state
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        rememberMe: false,
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            const res = await api.post('/auth/login', {
                email: formData.email,
                password: formData.password
            });

            console.log("Login success response:", res.data);

            // Save token and role
            localStorage.setItem('token', res.data.access_token);
            const userRole = res.data.role;
            localStorage.setItem('role', userRole);

            api.defaults.headers.common['Authorization'] = `Bearer ${res.data.access_token}`;
            window.dispatchEvent(new Event('auth-change'));

            // Navigate to appropriate dashboard based on role
            if (userRole === 'admin' || userRole === 'super_admin') {
                navigate('/admin');
            } else {
                // Check for pending plan
                const params = new URLSearchParams(window.location.search);
                const pendingPlan = params.get('plan');

                if (pendingPlan) {
                    // Redirect to pricing to complete checkout
                    // We pass it as state or query param for Pricing to auto-trigger?
                    // Pricing page loads user details on mount.
                    // Let's go to pricing. User can click "Select" again, which is fine, OR we can auto-trigger.
                    // Simpler: Go to pricing.
                    navigate('/pricing'); // User will select plan again (now logged in)
                    // Or better: navigate(`/pricing?auto_select=${pendingPlan}`);
                } else {
                    // Standard flow: Profile -> Subscription
                    // User wants "Profile eka ara ape kalin ewa wag ita passe pliwelata sbcription e set eka watenna ona"
                    // So go to Profile first.
                    navigate('/profile?next=pricing');
                }
            }
        } catch (err) {
            console.error("Login Error:", err);
            const errorMsg = err.response?.data?.detail || err.message || "Invalid login credentials";
            setError(errorMsg);
            alert("Login Failed: " + (typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg)));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <FloatingHearts />

            <div style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '6rem 1rem 2rem',
            }}>
                <motion.div
                    className="glass-card"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    style={{
                        width: '100%',
                        maxWidth: '450px',
                        padding: '3rem',
                    }}
                >
                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        style={{ textAlign: 'center', marginBottom: '2rem' }}
                    >
                        <motion.span
                            style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }}
                            animate={{ scale: [1, 1.1, 1] }}
                            transition={{ duration: 2, repeat: Infinity }}
                        >
                            💕
                        </motion.span>
                        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
                            {t('login.title')}
                        </h1>
                        <p style={{ color: 'var(--text-secondary)' }}>
                            {t('login.subtitle')}
                        </p>
                    </motion.div>

                    {/* Error Message */}
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            style={{
                                padding: '1rem',
                                background: 'rgba(255, 59, 48, 0.2)',
                                border: '1px solid rgba(255, 59, 48, 0.5)',
                                borderRadius: 'var(--radius-md)',
                                marginBottom: '1.5rem',
                                color: '#ff6b6b',
                            }}
                        >
                            {error}
                        </motion.div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit}>
                        <motion.div
                            className="form-group"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 }}
                        >
                            <label className="form-label">{t('login.email')}</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className="form-input"
                                placeholder={t('login.emailPlaceholder')}
                                required
                            />
                        </motion.div>

                        <motion.div
                            className="form-group"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.4 }}
                        >
                            <label className="form-label">{t('login.password')}</label>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                className="form-input"
                                placeholder={t('login.passwordPlaceholder')}
                                required
                            />
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.5 }}
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginBottom: '1.5rem',
                            }}
                        >
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                                <input
                                    type="checkbox"
                                    name="rememberMe"
                                    checked={formData.rememberMe}
                                    onChange={handleChange}
                                    style={{
                                        width: '18px',
                                        height: '18px',
                                        accentColor: 'var(--color-accent-gold)',
                                    }}
                                />
                                <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                    {t('login.rememberMe')}
                                </span>
                            </label>
                            <Link
                                to="/forgot-password"
                                style={{
                                    color: 'var(--color-accent-gold)',
                                    textDecoration: 'none',
                                    fontSize: '0.9rem',
                                }}
                            >
                                {t('login.forgotPassword')}
                            </Link>
                        </motion.div>

                        <motion.button
                            type="submit"
                            className="btn btn-primary"
                            disabled={isLoading}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.6 }}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            style={{
                                width: '100%',
                                padding: '1rem',
                                fontSize: '1.1rem',
                                position: 'relative',
                            }}
                        >
                            {isLoading ? (
                                <motion.span
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                    style={{ display: 'inline-block' }}
                                >
                                    ⏳
                                </motion.span>
                            ) : (
                                t('login.submit')
                            )}
                        </motion.button>
                    </form>

                    {/* Divider */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.7 }}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            margin: '2rem 0',
                            gap: '1rem',
                        }}
                    >
                        <div style={{ flex: 1, height: '1px', background: 'var(--glass-border)' }} />
                        <span style={{ color: 'var(--text-muted)' }}>{t('login.or')}</span>
                        <div style={{ flex: 1, height: '1px', background: 'var(--glass-border)' }} />
                    </motion.div>

                    {/* Social Login */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.8 }}
                        style={{ display: 'flex', gap: '1rem' }}
                    >
                        <motion.button
                            className="btn btn-secondary"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            style={{ flex: 1, padding: '0.75rem' }}
                        >
                            📘 Facebook
                        </motion.button>
                        <motion.button
                            className="btn btn-secondary"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            style={{ flex: 1, padding: '0.75rem' }}
                        >
                            🔴 Google
                        </motion.button>
                    </motion.div>

                    {/* Register Link */}
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.9 }}
                        style={{
                            textAlign: 'center',
                            marginTop: '2rem',
                            color: 'var(--text-secondary)',
                        }}
                    >
                        {t('login.noAccount')}{' '}
                        <Link
                            to="/register"
                            style={{ color: 'var(--color-accent-gold)', textDecoration: 'none', fontWeight: 600 }}
                        >
                            {t('login.registerNow')}
                        </Link>
                    </motion.p>
                </motion.div>
            </div>
        </>
    );
}
