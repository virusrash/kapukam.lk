import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useEffect, useRef, useState } from 'react';
import FloatingHearts from '../components/FloatingHearts';

// Animated Counter Component
function AnimatedCounter({ target, duration = 2000, suffix = '' }) {
    const [count, setCount] = useState(0);
    const [isVisible, setIsVisible] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                }
            },
            { threshold: 0.5 }
        );

        if (ref.current) {
            observer.observe(ref.current);
        }

        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!isVisible) return;

        let startTime;
        const animate = (currentTime) => {
            if (!startTime) startTime = currentTime;
            const progress = Math.min((currentTime - startTime) / duration, 1);
            setCount(Math.floor(progress * target));
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        requestAnimationFrame(animate);
    }, [isVisible, target, duration]);

    return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

export default function Home() {
    const { t } = useTranslation();

    const features = [
        {
            icon: '🔒',
            title: t('home.features.verified.title'),
            description: t('home.features.verified.description'),
        },
        {
            icon: '🎯',
            title: t('home.features.matching.title'),
            description: t('home.features.matching.description'),
        },
        {
            icon: '🛡️',
            title: t('home.features.privacy.title'),
            description: t('home.features.privacy.description'),
        },
        {
            icon: '💬',
            title: t('home.features.communication.title'),
            description: t('home.features.communication.description'),
        },
    ];

    const stats = [
        { number: 50000, suffix: '+', label: t('home.stats.members') },
        { number: 15000, suffix: '+', label: t('home.stats.marriages') },
        { number: 98, suffix: '%', label: t('home.stats.satisfaction') },
        { number: 24, suffix: '/7', label: t('home.stats.support') },
    ];

    const testimonials = [
        {
            name: 'Nimal & Kumari',
            location: 'Colombo',
            image: 'https://images.unsplash.com/photo-1529634806980-85c3dd6d34ac?w=100&h=100&fit=crop',
            text: t('home.testimonials.1'),
        },
        {
            name: 'Suresh & Priya',
            location: 'Kandy',
            image: 'https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?w=100&h=100&fit=crop',
            text: t('home.testimonials.2'),
        },
        {
            name: 'Kamal & Dilini',
            location: 'Galle',
            image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
            text: t('home.testimonials.3'),
        },
    ];

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.2,
            },
        },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 30 },
        visible: { opacity: 1, y: 0 },
    };

    return (
        <>
            <FloatingHearts />

            {/* Hero Section */}
            <section className="hero">
                <div className="hero-content">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8 }}
                    >
                        <motion.span
                            style={{ fontSize: '4rem', display: 'block', marginBottom: '1rem' }}
                            animate={{
                                scale: [1, 1.1, 1],
                                rotate: [0, 5, -5, 0],
                            }}
                            transition={{
                                duration: 2,
                                repeat: Infinity,
                                repeatDelay: 2,
                            }}
                        >
                            💕
                        </motion.span>
                    </motion.div>

                    <motion.h1
                        className="hero-title"
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                    >
                        {t('home.hero.title')} <span className="text-gradient">{t('home.hero.highlight')}</span>
                    </motion.h1>

                    <motion.p
                        className="hero-subtitle"
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.4 }}
                    >
                        {t('home.hero.subtitle')}
                    </motion.p>

                    <motion.div
                        className="hero-buttons"
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.6 }}
                    >
                        <Link to="/register">
                            <motion.button
                                className="btn btn-primary"
                                whileHover={{ scale: 1.05, boxShadow: '0 15px 40px rgba(212,175,55,0.4)' }}
                                whileTap={{ scale: 0.95 }}
                                style={{ padding: '1rem 2.5rem', fontSize: '1.1rem' }}
                            >
                                {t('home.hero.cta')} ✨
                            </motion.button>
                        </Link>
                        <Link to="/register">
                            <motion.button
                                className="btn btn-outline"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                style={{ padding: '1rem 2.5rem', fontSize: '1.1rem' }}
                            >
                                {t('home.hero.browse')}
                            </motion.button>
                        </Link>
                    </motion.div>
                </div>

                {/* Scroll Indicator */}
                <motion.div
                    style={{
                        position: 'absolute',
                        bottom: '2rem',
                        left: '50%',
                        transform: 'translateX(-50%)',
                    }}
                    animate={{ y: [0, 10, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                >
                    <span style={{ fontSize: '2rem', opacity: 0.5 }}>⌄</span>
                </motion.div>
            </section>

            {/* Stats Section */}
            <section className="section" style={{ background: 'rgba(0,0,0,0.2)' }}>
                <div className="container">
                    <motion.div
                        className="stats-grid"
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.3 }}
                    >
                        {stats.map((stat, index) => (
                            <motion.div
                                key={index}
                                className="stat-item glass-card"
                                variants={itemVariants}
                            >
                                <div className="stat-number">
                                    <AnimatedCounter target={stat.number} suffix={stat.suffix} />
                                </div>
                                <div className="stat-label">{stat.label}</div>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* Features Section */}
            <section className="section">
                <div className="container">
                    <motion.div
                        className="section-title"
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2>{t('home.features.title')}</h2>
                        <p className="section-subtitle">{t('home.features.subtitle')}</p>
                    </motion.div>

                    <motion.div
                        className="features-grid"
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                    >
                        {features.map((feature, index) => (
                            <motion.div
                                key={index}
                                className="feature-card glass-card"
                                variants={itemVariants}
                                whileHover={{ y: -10, scale: 1.02 }}
                            >
                                <motion.div
                                    className="feature-icon"
                                    animate={{ rotate: [0, 10, -10, 0] }}
                                    transition={{ duration: 3, repeat: Infinity, delay: index * 0.5 }}
                                >
                                    {feature.icon}
                                </motion.div>
                                <h3 className="feature-title">{feature.title}</h3>
                                <p className="feature-description">{feature.description}</p>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* How It Works */}
            <section className="section" style={{ background: 'rgba(0,0,0,0.2)' }}>
                <div className="container">
                    <motion.div
                        className="section-title"
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2>{t('home.howItWorks.title')}</h2>
                    </motion.div>

                    <motion.div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                            gap: '2rem',
                            position: 'relative',
                        }}
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                    >
                        {[1, 2, 3, 4].map((step, index) => (
                            <motion.div
                                key={step}
                                className="glass-card"
                                variants={itemVariants}
                                style={{ textAlign: 'center', position: 'relative' }}
                            >
                                <motion.div
                                    style={{
                                        width: '60px',
                                        height: '60px',
                                        borderRadius: '50%',
                                        background: 'linear-gradient(135deg, #d4af37, #e8a4b8)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        margin: '0 auto 1rem',
                                        fontSize: '1.5rem',
                                        fontWeight: 'bold',
                                        color: '#1a0a1e',
                                    }}
                                    whileHover={{ scale: 1.1, rotate: 360 }}
                                    transition={{ duration: 0.5 }}
                                >
                                    {step}
                                </motion.div>
                                <h3 style={{ marginBottom: '0.5rem' }}>{t(`home.howItWorks.step${step}.title`)}</h3>
                                <p style={{ color: 'var(--text-secondary)' }}>{t(`home.howItWorks.step${step}.description`)}</p>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* Testimonials */}
            <section className="section">
                <div className="container">
                    <motion.div
                        className="section-title"
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2>{t('home.testimonials.title')}</h2>
                        <p className="section-subtitle">{t('home.testimonials.subtitle')}</p>
                    </motion.div>

                    <motion.div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                            gap: '2rem',
                        }}
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                    >
                        {testimonials.map((testimonial, index) => (
                            <motion.div
                                key={index}
                                className="glass-card"
                                variants={itemVariants}
                                whileHover={{ y: -5 }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                                    <img
                                        src={testimonial.image}
                                        alt={testimonial.name}
                                        style={{
                                            width: '60px',
                                            height: '60px',
                                            borderRadius: '50%',
                                            objectFit: 'cover',
                                            border: '2px solid var(--color-accent-gold)',
                                        }}
                                    />
                                    <div>
                                        <h4 style={{ marginBottom: '0.25rem' }}>{testimonial.name}</h4>
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>📍 {testimonial.location}</p>
                                    </div>
                                </div>
                                <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                                    "{testimonial.text}"
                                </p>
                                <div style={{ marginTop: '1rem', color: 'var(--color-accent-gold)' }}>
                                    ⭐⭐⭐⭐⭐
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="section" style={{ textAlign: 'center' }}>
                <div className="container">
                    <motion.div
                        className="glass-card"
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        style={{ padding: '4rem 2rem', maxWidth: '800px', margin: '0 auto' }}
                    >
                        <motion.span
                            style={{ fontSize: '4rem', display: 'block', marginBottom: '1rem' }}
                            animate={{ scale: [1, 1.1, 1] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                        >
                            💍
                        </motion.span>
                        <h2 style={{ marginBottom: '1rem' }}>{t('home.cta.title')}</h2>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', maxWidth: '500px', margin: '0 auto 2rem' }}>
                            {t('home.cta.description')}
                        </p>
                        <Link to="/register">
                            <motion.button
                                className="btn btn-primary"
                                whileHover={{ scale: 1.05, boxShadow: '0 15px 40px rgba(212,175,55,0.4)' }}
                                whileTap={{ scale: 0.95 }}
                                style={{ padding: '1rem 3rem', fontSize: '1.1rem' }}
                            >
                                {t('home.cta.button')} 💕
                            </motion.button>
                        </Link>
                    </motion.div>
                </div>
            </section>
        </>
    );
}
