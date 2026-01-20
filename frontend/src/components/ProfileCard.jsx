
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api } from '../api';
import MatchInsightModal from './MatchInsightModal';

export default function ProfileCard({ profile, index = 0 }) {
    const [isLiked, setIsLiked] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [matchResult, setMatchResult] = useState(null);
    const [showMatchModal, setShowMatchModal] = useState(false);
    const { t } = useTranslation();

    const handleMatchCheck = async () => {
        setIsAnalyzing(true);
        try {
            const res = await api.post('/matches/check', { profile_id: profile.id });
            setMatchResult(res.data);
            setShowMatchModal(true);
        } catch (err) {
            console.error(err);
            alert("Failed to analyze match");
        } finally {
            setIsAnalyzing(false);
        }
    };

    const defaultProfile = {
        id: profile.id,
        name: profile.name || profile.user?.full_name || (profile.gender === 'Male' ? 'Groom' : 'Bride'),
        age: profile.dob ? (new Date().getFullYear() - new Date(profile.dob).getFullYear()) : 'Age N/A',
        location: profile.district || 'Location N/A',
        profession: profile.profession || 'Profession N/A',
        image: profile.photo || 'https://via.placeholder.com/400x500',
        horoscope: profile.horoscope_photo_1,
        matchPercentage: Math.floor(Math.random() * 20) + 75,
        ...profile,
    };

    return (
        <>
            <motion.div
                className="glass-card"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
                whileHover={{ y: -10, boxShadow: '0 20px 60px rgba(0,0,0,0.6), 0 0 20px rgba(212,175,55,0.1)' }}
                style={{
                    position: 'relative',
                    overflow: 'visible',
                    padding: '0.8rem',
                    borderRadius: '28px',
                    border: '1px solid rgba(255,255,255,0.1)',
                    background: 'rgba(255,255,255,0.03)'
                }}
            >
                {/* Match Percentage Badge - Glowing */}
                <motion.div
                    initial={{ scale: 0, x: 20 }}
                    animate={{ scale: 1, x: 0 }}
                    transition={{ delay: 0.2 + index * 0.05, type: 'spring' }}
                    style={{
                        position: 'absolute',
                        top: '-10px',
                        right: '20px',
                        background: 'linear-gradient(135deg, #d4af37, #f6e27a)',
                        color: '#1a0a1e',
                        padding: '0.4rem 1rem',
                        borderRadius: '12px',
                        fontSize: '0.85rem',
                        fontWeight: '800',
                        boxShadow: '0 10px 20px rgba(212,175,55,0.4)',
                        zIndex: 5,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.4rem'
                    }}
                >
                    <span style={{ fontSize: '1rem' }}>🔥</span>
                    {defaultProfile.matchPercentage}%
                </motion.div>

                {/* Photo Section */}
                <div style={{
                    borderRadius: '22px',
                    overflow: 'hidden',
                    position: 'relative',
                    aspectRatio: '1',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
                }}>
                    <motion.img
                        src={defaultProfile.image}
                        alt={defaultProfile.name}
                        whileHover={{ scale: 1.1 }}
                        transition={{ duration: 0.4 }}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />

                    {/* Quick Info Overlay */}
                    <div style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        padding: '2rem 1rem 1rem',
                        background: 'linear-gradient(transparent, rgba(0,0,0,0.9))',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-end'
                    }}>
                        <div>
                            <h3 style={{ color: '#fff', fontSize: '1.2rem', marginBottom: '0.2rem', fontWeight: '700' }}>{defaultProfile.name}</h3>
                            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem' }}>{defaultProfile.age} • {defaultProfile.location}</p>
                        </div>
                    </div>
                </div>

                {/* Content Section */}
                <div style={{ padding: '1rem 0.5rem 0.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <p style={{ color: 'var(--color-accent-gold)', fontSize: '0.9rem', fontWeight: '500', margin: 0 }}>
                            💼 {defaultProfile.profession}
                        </p>
                        <motion.button
                            onClick={() => setIsLiked(!isLiked)}
                            whileTap={{ scale: 0.8 }}
                            style={{
                                background: 'rgba(255,255,255,0.05)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                width: '35px',
                                height: '35px',
                                borderRadius: '10px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '1.1rem',
                                cursor: 'pointer',
                            }}
                        >
                            {isLiked ? '❤️' : '🤍'}
                        </motion.button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 45px', gap: '0.6rem' }}>
                        <motion.button
                            onClick={handleMatchCheck}
                            className="btn btn-primary"
                            whileHover={{ scale: 1.02, boxShadow: '0 5px 15px rgba(157, 78, 221, 0.4)' }}
                            whileTap={{ scale: 0.98 }}
                            disabled={isAnalyzing}
                            style={{
                                padding: '0.8rem',
                                fontSize: '0.95rem',
                                background: 'linear-gradient(90deg, #6610f2, #9d4edd)',
                                borderRadius: '14px',
                                border: 'none'
                            }}
                        >
                            {isAnalyzing ? 'Analyzing...' : 'Analyze Match'}
                        </motion.button>

                        <Link to={`/profile/${defaultProfile.id}`} style={{ width: '100%' }}>
                            <motion.button
                                whileHover={{ scale: 1.05, background: 'rgba(255,255,255,0.1)' }}
                                whileTap={{ scale: 0.95 }}
                                style={{
                                    width: '100%',
                                    height: '100%',
                                    background: 'rgba(255,255,255,0.05)',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    borderRadius: '14px',
                                    cursor: 'pointer',
                                    color: '#fff'
                                }}
                            >
                                👁️
                            </motion.button>
                        </Link>
                    </div>
                </div>
            </motion.div>

            {/* Match Result Modal */}
            <AnimatePresence mode="wait">
                {showMatchModal && matchResult && (
                    <MatchInsightModal
                        result={matchResult}
                        onClose={() => setShowMatchModal(false)}
                    />
                )}
            </AnimatePresence>
        </>
    );

}
