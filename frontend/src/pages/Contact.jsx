import { useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import FloatingHearts from '../components/FloatingHearts';

export default function Contact() {
    const { t } = useTranslation();
    const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
    const [isLoading, setIsLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        setIsLoading(true);
        setTimeout(() => { setIsLoading(false); setSuccess(true); }, 1500);
    };

    const contactInfo = [
        { icon: '📍', title: t('contact.address'), value: 'No. 123, Galle Road, Colombo 03, Sri Lanka' },
        { icon: '📞', title: t('contact.phone'), value: '+94 11 234 5678' },
        { icon: '📧', title: t('contact.email'), value: 'info@kapukam.lk' },
        { icon: '⏰', title: t('contact.hours'), value: 'Mon - Sat: 9AM - 6PM' },
    ];

    return (
        <>
            <FloatingHearts />
            <div style={{ paddingTop: '6rem', minHeight: '100vh' }}>
                <div className="container">
                    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} style={{ textAlign: 'center', marginBottom: '3rem' }}>
                        <motion.span style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }} animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity }}>📬</motion.span>
                        <h1>{t('contact.title')}</h1>
                        <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '1rem auto' }}>{t('contact.subtitle')}</p>
                    </motion.div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                        {/* Contact Form */}
                        <motion.div className="glass-card" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
                            <h2 style={{ marginBottom: '1.5rem' }}>{t('contact.sendMessage')}</h2>
                            {success ? (
                                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ textAlign: 'center', padding: '2rem' }}>
                                    <span style={{ fontSize: '4rem' }}>✅</span>
                                    <h3 style={{ marginTop: '1rem' }}>{t('contact.success')}</h3>
                                </motion.div>
                            ) : (
                                <form onSubmit={handleSubmit}>
                                    <div className="form-group">
                                        <label className="form-label">{t('contact.name')}</label>
                                        <input type="text" className="form-input" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">{t('contact.emailLabel')}</label>
                                        <input type="email" className="form-input" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">{t('contact.subject')}</label>
                                        <input type="text" className="form-input" value={formData.subject} onChange={(e) => setFormData({ ...formData, subject: e.target.value })} required />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">{t('contact.message')}</label>
                                        <textarea className="form-input" rows={5} value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} required style={{ resize: 'vertical' }} />
                                    </div>
                                    <motion.button type="submit" className="btn btn-primary" disabled={isLoading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} style={{ width: '100%' }}>
                                        {isLoading ? '⏳' : t('contact.send')}
                                    </motion.button>
                                </form>
                            )}
                        </motion.div>

                        {/* Contact Info */}
                        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
                            <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
                                <h2 style={{ marginBottom: '1.5rem' }}>{t('contact.info')}</h2>
                                {contactInfo.map((info, i) => (
                                    <motion.div key={i} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.1 }} style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                                        <span style={{ fontSize: '1.5rem', width: '50px', height: '50px', background: 'var(--glass-bg)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{info.icon}</span>
                                        <div><p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{info.title}</p><p style={{ fontWeight: 500 }}>{info.value}</p></div>
                                    </motion.div>
                                ))}
                            </div>
                            <div className="glass-card">
                                <h3 style={{ marginBottom: '1rem' }}>{t('contact.followUs')}</h3>
                                <div style={{ display: 'flex', gap: '1rem' }}>
                                    {['📘', '📸', '🐦', '📺'].map((icon, i) => (
                                        <motion.a key={i} href="#" whileHover={{ scale: 1.1, y: -3 }} style={{ width: '45px', height: '45px', background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', textDecoration: 'none' }}>{icon}</motion.a>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </>
    );
}
