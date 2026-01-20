import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../api';
import MatchInsightModal from '../components/MatchInsightModal';
import ReportModal from '../components/ReportModal';
import ChatWindow from '../components/ChatWindow';

export default function PublicProfile() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [matchResult, setMatchResult] = useState(null);
    const [isMatching, setIsMatching] = useState(false);
    const [showChat, setShowChat] = useState(false);
    const [showReportModal, setShowReportModal] = useState(false);

    useEffect(() => {
        if (id) {
            fetchProfile();
        }
    }, [id]);

    const fetchProfile = async () => {
        try {
            const res = await api.get(`/profiles/${id}`);
            setProfile(res.data);
        } catch (err) {
            console.error(err);
            if (err.response?.status === 404) {
                alert("Profile not found");
                navigate('/browse');
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleCheckMatch = async () => {
        setIsMatching(true);
        try {
            const res = await api.post(`/matches/horoscope-compatibility/${id}`);
            setMatchResult(res.data);
        } catch (err) {
            console.error(err);
            alert("Failed to get match analysis. Are you logged in?");
        } finally {
            setIsMatching(false);
        }
    };

    const handleReportSubmit = async (reason, description) => {
        await api.post(`/profiles/${id}/report?reason=${reason}&description=${encodeURIComponent(description)}`);
        // Success is handled by ReportModal
    };

    if (isLoading) return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="spinner"></div>
        </div>
    );

    if (!profile) return null;

    return (
        <div style={{ paddingTop: '120px', minHeight: '100vh', paddingBottom: '6rem' }}>
            <div className="container">
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 350px) 1fr', gap: '3rem', alignItems: 'flex-start' }} className="profile-layout">
                    {/* Left Column: Image & Basic Status */}
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6 }}
                        style={{ position: 'sticky', top: '120px' }}
                    >
                        <div className="glass-card" style={{ padding: '1rem', borderRadius: '30px' }}>
                            <div style={{
                                width: '100%',
                                aspectRatio: '3/4',
                                borderRadius: '22px',
                                overflow: 'hidden',
                                border: '1px solid rgba(212, 175, 55, 0.3)',
                                boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
                                position: 'relative'
                            }}>
                                <img
                                    src={profile.photo || "https://via.placeholder.com/300x400"}
                                    alt="Profile"
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                                <div style={{
                                    position: 'absolute', bottom: 0, left: 0, right: 0,
                                    padding: '2rem 1.5rem 1.5rem',
                                    background: 'linear-gradient(transparent, rgba(13, 10, 18, 0.95))'
                                }}>
                                    <h1 className="glow-text" style={{ fontSize: '1.8rem', color: '#fff', marginBottom: '0.2rem' }}>
                                        {profile.gender === 'Male' ? 'මනාලයා' : 'මනාලිය'}
                                    </h1>
                                    <p style={{ color: 'var(--color-accent-gold)', fontWeight: '600', letterSpacing: '1px' }}>
                                        {profile.district} • {profile.religion}
                                    </p>
                                </div>
                            </div>

                            <div style={{ padding: '1.5rem', display: 'grid', gap: '1rem' }}>
                                <motion.button
                                    whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(157, 78, 221, 0.4)' }}
                                    whileTap={{ scale: 0.95 }}
                                    className="btn btn-primary"
                                    style={{
                                        width: '100%',
                                        padding: '1.2rem',
                                        fontSize: '1.1rem',
                                        background: 'linear-gradient(90deg, #6610f2, #9d4edd)',
                                        border: 'none',
                                        borderRadius: '16px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '0.8rem'
                                    }}
                                    onClick={handleCheckMatch}
                                    disabled={isMatching}
                                >
                                    {isMatching ? <span className="spinner" style={{ width: '20px', height: '20px' }} /> : '✨'}
                                    <strong>AI Compatibility</strong>
                                </motion.button>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
                                    <button
                                        className="btn btn-secondary"
                                        style={{ borderRadius: '14px', padding: '0.8rem' }}
                                        onClick={() => setShowChat(!showChat)}
                                    >
                                        💬 Message
                                    </button>
                                    <motion.button
                                        whileHover={{ backgroundColor: 'rgba(255, 59, 48, 0.2)' }}
                                        className="btn"
                                        style={{
                                            borderRadius: '14px', padding: '0.8rem',
                                            background: 'rgba(255, 255, 255, 0.05)',
                                            border: '1px solid rgba(255, 59, 48, 0.3)',
                                            color: '#ff3b30'
                                        }}
                                        onClick={() => setShowReportModal(true)}
                                    >
                                        🚩 Report
                                    </motion.button>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Right Column: Detailed Info */}
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6 }}
                        className="glass-card"
                        style={{ padding: '3rem', borderRadius: '40px' }}
                    >
                        <section style={{ marginBottom: '3rem' }}>
                            <h2 className="text-gradient" style={{ fontSize: '2rem', marginBottom: '1.5rem' }}>Personal Profile</h2>
                            <p style={{ lineHeight: '1.8', color: 'rgba(255,255,255,0.8)', fontSize: '1.1rem' }}>
                                {profile.about || "This member has not provided a bio yet, but they seem interesting!"}
                            </p>
                        </section>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem' }}>
                            <InfoBox label="Education" value={profile.education} icon="🎓" />
                            <InfoBox label="Occupation" value={profile.profession} icon="💼" />
                            <InfoBox label="Religion" value={profile.religion} icon="☸️" />
                            <InfoBox label="Caste" value={profile.caste || 'Not specified'} icon="🧬" />
                            <InfoBox label="Height" value={profile.height} icon="📏" />
                            <InfoBox label="Hometown" value={profile.city || profile.district} icon="🏠" />
                        </div>

                        {showChat && (
                            <div style={{ marginTop: '3rem' }}>
                                <ChatWindow
                                    receiverId={profile.user_id}
                                    receiverName={profile.user?.full_name || "User"}
                                    receiverPhoto={profile.photo}
                                    onClose={() => setShowChat(false)}
                                />
                            </div>
                        )}
                    </motion.div>
                </div>

                {/* AI Match Result */}
                <AnimatePresence>
                    {matchResult && (
                        <MatchInsightModal
                            result={matchResult}
                            onClose={() => setMatchResult(null)}
                        />
                    )}
                </AnimatePresence>

                {/* Report Modal */}
                <AnimatePresence>
                    <ReportModal
                        isOpen={showReportModal}
                        onClose={() => setShowReportModal(false)}
                        onSubmit={handleReportSubmit}
                        reportingUser={profile.user?.full_name || "this user"}
                    />
                </AnimatePresence>
            </div>
        </div>
    );
}

// Helper component for info display
function InfoBox({ label, value, icon }) {
    return (
        <div style={{
            padding: '1.5rem',
            background: 'rgba(255, 255, 255, 0.03)',
            borderRadius: '20px',
            border: '1px solid rgba(255, 255, 255, 0.05)',
            transition: 'all 0.3s ease'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '0.8rem' }}>
                <span style={{ fontSize: '1.2rem' }}>{icon}</span>
                <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: '600' }}>{label}</span>
            </div>
            <p style={{ fontSize: '1.1rem', color: '#fff', fontWeight: '500', margin: 0 }}>{value || '-'}</p>
        </div>
    );
}


