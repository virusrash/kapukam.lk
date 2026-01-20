import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';

export default function MatchInsightModal({ result, onClose }) {
    if (!result) return null;

    // Animation variants
    const overlayVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1 },
        exit: { opacity: 0 }
    };

    const modalVariants = {
        hidden: { scale: 0.8, opacity: 0, y: 50 },
        visible: {
            scale: 1,
            opacity: 1,
            y: 0,
            transition: { type: "spring", damping: 25, stiffness: 300 }
        },
        exit: { scale: 0.8, opacity: 0, y: 50 }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };


    return (
        <motion.div
            className="match-modal-overlay"
            variants={overlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={onClose}
            style={{
                position: 'fixed',
                inset: 0,
                zIndex: 99999, // Higher than nav
                background: 'rgba(10, 5, 20, 0.9)',
                backdropFilter: 'blur(15px)',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'flex-start', // Start from top to prevent cutoff
                padding: '4rem 1rem 2rem', // Room for header
                overflowY: 'auto'
            }}
        >
            <motion.div
                className="match-modal-content"
                variants={modalVariants}
                onClick={(e) => e.stopPropagation()}
                style={{
                    width: '100%',
                    maxWidth: '650px',
                    background: 'rgba(25, 15, 45, 0.95)',
                    borderRadius: '40px',
                    border: '1px solid rgba(212, 175, 55, 0.2)',
                    boxShadow: '0 20px 100px rgba(0, 0, 0, 0.8), 0 0 40px rgba(212, 175, 55, 0.05)',
                    padding: '3rem',
                    position: 'relative',
                    overflow: 'visible', // For floating elements
                    color: '#fff'
                }}
            >
                {/* Close Button - More Premium */}
                <motion.button
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={onClose}
                    style={{
                        position: 'absolute', top: '1.5rem', right: '1.5rem',
                        background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                        color: '#fff', width: '40px', height: '40px', borderRadius: '12px',
                        cursor: 'pointer', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        zIndex: 10
                    }}
                >
                    ✕
                </motion.button>

                {/* Header Section */}
                <div style={{ textAlign: 'center', marginBottom: '3rem', position: 'relative', zIndex: 1 }}>
                    <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 100, damping: 15, delay: 0.2 }}
                        style={{
                            width: '150px', height: '150px', margin: '0 auto 1.5rem',
                            borderRadius: '50%',
                            background: `conic-gradient(var(--color-accent-gold) ${result.score}%, rgba(255,255,255,0.05) 0)`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            position: 'relative',
                            boxShadow: '0 0 50px rgba(212, 175, 55, 0.2)'
                        }}
                    >
                        <div style={{
                            width: '135px', height: '135px', background: '#1a1025', borderRadius: '50%',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column',
                            border: '1px solid rgba(212, 175, 55, 0.1)'
                        }}>
                            <motion.span
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.5 }}
                                style={{ fontSize: '3rem', fontWeight: '900', background: 'linear-gradient(to right, #fff, #d4af37, #fff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
                            >
                                {result.score}%
                            </motion.span>
                            <span style={{ fontSize: '0.8rem', color: 'var(--color-accent-gold)', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: '600' }}>Match</span>
                        </div>

                        {/* Decorative sparkles */}
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                            style={{ position: 'absolute', inset: -10, borderRadius: '50%', border: '1px dashed rgba(212,175,55,0.3)', pointerEvents: 'none' }}
                        />
                    </motion.div>

                    <motion.h2 variants={itemVariants} style={{ fontSize: '2.2rem', fontWeight: '800', marginBottom: '1rem' }}>
                        Your <span className="text-gradient">Match Insight</span>
                    </motion.h2>

                    <motion.div variants={itemVariants} style={{ position: 'relative', padding: '0 1rem' }}>
                        <span style={{ position: 'absolute', top: 0, left: 0, fontSize: '2rem', opacity: 0.2 }}>"</span>
                        <p style={{ fontSize: '1.15rem', color: '#f0f0f0', lineHeight: '1.6', marginBottom: '1rem' }}>
                            {result.description}
                        </p>
                        <p style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.6)', fontFamily: '"Noto Sans Sinhala", sans-serif', fontWeight: '400' }}>
                            {result.sinhala_description}
                        </p>
                        <span style={{ position: 'absolute', bottom: -10, right: 0, fontSize: '2rem', opacity: 0.2 }}>"</span>
                    </motion.div>
                </div>

                {/* Compatibility Pillars */}
                <div style={{ display: 'grid', gap: '1.2rem', marginBottom: '3rem' }}>
                    {['Mental', 'Emotional', 'Physical'].map((key, i) => {
                        const item = result.compatibility_details[key.toLowerCase()];
                        return (
                            <motion.div
                                key={key}
                                variants={itemVariants}
                                transition={{ delay: 0.4 + (i * 0.1) }}
                                style={{
                                    background: 'rgba(255,255,255,0.02)',
                                    padding: '1.5rem',
                                    borderRadius: '20px',
                                    border: '1px solid rgba(255,255,255,0.05)',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '1rem'
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--color-accent-gold)', boxShadow: '0 0 10px var(--color-accent-gold)' }} />
                                        <strong style={{ fontSize: '1.1rem', letterSpacing: '0.5px' }}>{item.label}</strong>
                                    </div>
                                    <span style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.4)', fontWeight: '500' }}>{item.label_si}</span>
                                </div>

                                <div style={{ position: 'relative' }}>
                                    <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', overflow: 'hidden' }}>
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${item.score}%` }}
                                            transition={{ duration: 1.5, ease: "easeOut", delay: 0.7 + (i * 0.1) }}
                                            style={{
                                                height: '100%',
                                                background: 'linear-gradient(90deg, #6610f2, #9d4edd, #d4af37)',
                                                boxShadow: '0 0 15px rgba(157, 78, 221, 0.5)'
                                            }}
                                        />
                                    </div>
                                    <span style={{ position: 'absolute', right: 0, top: '-25px', fontSize: '0.8rem', color: 'var(--color-accent-gold)', fontWeight: 'bold' }}>{item.score}%</span>
                                </div>

                                <div style={{ background: 'rgba(0,0,0,0.2)', padding: '0.8rem', borderRadius: '12px' }}>
                                    <p style={{ fontSize: '0.95rem', color: '#e0e0e0', marginBottom: '0.5rem', lineHeight: '1.5' }}>{item.text}</p>
                                    <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)', lineHeight: '1.5' }}>{item.text_si}</p>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Gemini AI Section - "Magical" Look */}
                <motion.div
                    variants={itemVariants}
                    transition={{ delay: 0.8 }}
                    style={{
                        background: 'linear-gradient(135deg, rgba(157, 78, 221, 0.1), rgba(212, 175, 55, 0.05))',
                        padding: '2rem',
                        borderRadius: '24px',
                        border: '1px solid rgba(157, 78, 221, 0.2)',
                        boxShadow: 'inset 0 0 20px rgba(157, 78, 221, 0.1)',
                        position: 'relative',
                        overflow: 'hidden'
                    }}
                >
                    <div style={{ position: 'absolute', top: 0, right: 0, width: '100px', height: '100px', background: 'radial-gradient(circle, rgba(157, 78, 221, 0.2) 0%, transparent 70%)', filter: 'blur(20px)' }} />

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '1.2rem' }}>
                        <div style={{ fontSize: '1.8rem', filter: 'drop-shadow(0 0 10px rgba(255,255,255,0.5))' }}>✨</div>
                        <h3 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 'bold', color: '#fff' }}>Gemini AI <span style={{ color: 'var(--color-accent-gold)' }}>Expert Review</span></h3>
                    </div>

                    <p style={{ fontSize: '1.05rem', lineHeight: '1.7', color: '#fff', marginBottom: '1rem', fontWeight: '400' }}>
                        {result.compatibility_details.gemini_analysis}
                    </p>
                    <p style={{ fontSize: '0.95rem', lineHeight: '1.7', color: 'rgba(255,255,255,0.5)', fontStyle: 'italic' }}>
                        {result.compatibility_details.gemini_analysis_si}
                    </p>
                </motion.div>

                {/* Footer Button - More modern */}
                <motion.button
                    whileHover={{ scale: 1.02, boxShadow: '0 10px 40px rgba(212, 175, 55, 0.3)' }}
                    whileTap={{ scale: 0.98 }}
                    onClick={onClose}
                    className="btn btn-primary"
                    style={{
                        width: '100%',
                        marginTop: '3rem',
                        height: '60px',
                        fontSize: '1.2rem',
                        fontWeight: '800',
                        borderRadius: '18px',
                        letterSpacing: '1px'
                    }}
                >
                    Continue Exploring
                </motion.button>
            </motion.div>
        </motion.div>
    );
}
