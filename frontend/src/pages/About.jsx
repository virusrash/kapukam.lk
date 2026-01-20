import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import FloatingHearts from '../components/FloatingHearts';

export default function About() {
    const { t } = useTranslation();

    const team = [
        { name: 'Dr. Sunil Perera', role: t('about.team.ceo'), image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop' },
        { name: 'Kamala Silva', role: t('about.team.cto'), image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop' },
        { name: 'Nimal Fernando', role: t('about.team.operations'), image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop' },
    ];

    const values = [
        { icon: '💕', title: t('about.values.love.title'), desc: t('about.values.love.desc') },
        { icon: '🛡️', title: t('about.values.trust.title'), desc: t('about.values.trust.desc') },
        { icon: '🌏', title: t('about.values.culture.title'), desc: t('about.values.culture.desc') },
        { icon: '✨', title: t('about.values.quality.title'), desc: t('about.values.quality.desc') },
    ];

    return (
        <>
            <FloatingHearts />
            <div style={{ paddingTop: '6rem', minHeight: '100vh' }}>
                <div className="container">
                    {/* Hero */}
                    <motion.section initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="section" style={{ textAlign: 'center' }}>
                        <motion.span style={{ fontSize: '4rem', display: 'block', marginBottom: '1rem' }} animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity }}>💕</motion.span>
                        <h1>{t('about.title')}</h1>
                        <p style={{ color: 'var(--text-secondary)', maxWidth: '700px', margin: '1rem auto', fontSize: '1.1rem' }}>{t('about.subtitle')}</p>
                    </motion.section>

                    {/* Mission */}
                    <motion.section className="section" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
                        <div className="glass-card" style={{ textAlign: 'center', padding: '3rem' }}>
                            <h2 style={{ marginBottom: '1rem' }}>{t('about.mission.title')}</h2>
                            <p style={{ color: 'var(--text-secondary)', maxWidth: '800px', margin: '0 auto' }}>{t('about.mission.desc')}</p>
                        </div>
                    </motion.section>

                    {/* Values */}
                    <section className="section">
                        <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>{t('about.values.title')}</h2>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
                            {values.map((v, i) => (
                                <motion.div key={i} className="glass-card" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} whileHover={{ y: -5 }} style={{ textAlign: 'center' }}>
                                    <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '1rem' }}>{v.icon}</span>
                                    <h3 style={{ marginBottom: '0.5rem' }}>{v.title}</h3>
                                    <p style={{ color: 'var(--text-secondary)' }}>{v.desc}</p>
                                </motion.div>
                            ))}
                        </div>
                    </section>

                    {/* Team */}
                    <section className="section">
                        <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>{t('about.team.title')}</h2>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
                            {team.map((member, i) => (
                                <motion.div key={i} className="glass-card" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} whileHover={{ y: -5 }} style={{ textAlign: 'center' }}>
                                    <img src={member.image} alt={member.name} style={{ width: '120px', height: '120px', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--color-accent-gold)', marginBottom: '1rem' }} />
                                    <h3 style={{ marginBottom: '0.25rem' }}>{member.name}</h3>
                                    <p style={{ color: 'var(--color-accent-gold)' }}>{member.role}</p>
                                </motion.div>
                            ))}
                        </div>
                    </section>
                </div>
            </div>
        </>
    );
}
