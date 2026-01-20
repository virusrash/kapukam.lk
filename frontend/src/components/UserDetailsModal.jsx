import { motion } from 'framer-motion';

export default function UserDetailsModal({ isOpen, onClose, user }) {
    if (!isOpen || !user) return null;

    const profile = user.profile || {};

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(0, 0, 0, 0.7)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            overflowY: 'auto',
            padding: '2rem'
        }} onClick={onClose}>
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="glass"
                style={{
                    background: 'rgba(20, 20, 30, 0.95)',
                    borderRadius: '24px',
                    width: '90%',
                    maxWidth: '800px',
                    maxHeight: '90vh',
                    overflowY: 'auto',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                    position: 'relative'
                }}
                onClick={e => e.stopPropagation()}
            >
                {/* Header with Cover-like background */}
                <div style={{
                    height: '150px',
                    background: 'linear-gradient(135deg, #FF6B6B 0%, #556270 100%)',
                    position: 'relative',
                    borderRadius: '24px 24px 0 0'
                }}>
                    <button
                        onClick={onClose}
                        style={{
                            position: 'absolute',
                            top: '1rem',
                            right: '1rem',
                            background: 'rgba(0,0,0,0.3)',
                            border: 'none',
                            color: 'white',
                            fontSize: '1.5rem',
                            cursor: 'pointer',
                            borderRadius: '50%',
                            width: '40px',
                            height: '40px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                    >
                        ×
                    </button>

                    <div style={{
                        position: 'absolute',
                        bottom: '-50px',
                        left: '2rem',
                        padding: '4px',
                        background: 'rgba(20, 20, 30, 1)',
                        borderRadius: '50%'
                    }}>
                        <img
                            src={profile.photo || 'https://via.placeholder.com/150'}
                            alt={user.full_name}
                            style={{
                                width: '100px',
                                height: '100px',
                                borderRadius: '50%',
                                objectFit: 'cover',
                                border: '2px solid white'
                            }}
                        />
                    </div>
                </div>

                <div style={{ padding: '4rem 2rem 2rem 2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                        <div>
                            <h2 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.25rem' }}>{user.full_name}</h2>
                            <p style={{ color: 'var(--text-muted)' }}>{user.email} • {user.phone || 'No Phone'}</p>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <span style={{
                                padding: '0.5rem 1rem',
                                borderRadius: '20px',
                                background: user.is_active ? 'rgba(0, 230, 118, 0.2)' : 'rgba(255, 59, 48, 0.2)',
                                color: user.is_active ? '#00E676' : '#FF3B30',
                                fontWeight: 'bold',
                                fontSize: '0.8rem'
                            }}>
                                {user.is_active ? 'ACTIVE' : 'BANNED'}
                            </span>
                            <span style={{
                                padding: '0.5rem 1rem',
                                borderRadius: '20px',
                                background: 'rgba(255, 255, 255, 0.1)',
                                color: 'var(--text-muted)',
                                fontSize: '0.8rem',
                                textTransform: 'capitalize'
                            }}>
                                {user.role}
                            </span>
                        </div>
                    </div>

                    <div style={{ marginTop: '2rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem' }}>
                        {/* Personal Details */}
                        <div className="glass" style={{ padding: '1.5rem', borderRadius: '16px', background: 'rgba(255,255,255,0.03)' }}>
                            <h3 style={{ color: 'var(--color-accent-gold)', marginBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.5rem' }}>
                                Personal Information
                            </h3>
                            <div style={{ display: 'grid', gap: '0.8rem' }}>
                                <DetailItem label="Mobile Number" value={user.phone} />
                                <DetailItem label="Gender" value={profile.gender} />
                                <DetailItem label="Date of Birth" value={profile.dob} />
                                <DetailItem label="District" value={profile.district} />
                                <DetailItem label="Religion" value={profile.religion} />
                                <DetailItem label="Language" value={profile.language} />
                            </div>
                        </div>

                        {/* About & Horoscope */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                            <div className="glass" style={{ padding: '1.5rem', borderRadius: '16px', background: 'rgba(255,255,255,0.03)' }}>
                                <h3 style={{ color: 'var(--color-accent-gold)', marginBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.5rem' }}>
                                    About
                                </h3>
                                <p style={{ lineHeight: '1.6', color: 'var(--text-secondary)' }}>
                                    {profile.about || 'No description provided.'}
                                </p>
                            </div>

                            <div className="glass" style={{ padding: '1.5rem', borderRadius: '16px', background: 'rgba(255,255,255,0.03)' }}>
                                <h3 style={{ color: 'var(--color-accent-gold)', marginBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.5rem' }}>
                                    Horoscope Images
                                </h3>
                                <div style={{ display: 'flex', gap: '1rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
                                    {[profile.horoscope_photo_1, profile.horoscope_photo_2, profile.horoscope_photo_3].filter(Boolean).map((img, idx) => (
                                        <div key={idx} style={{
                                            minWidth: '100px',
                                            height: '100px',
                                            borderRadius: '8px',
                                            overflow: 'hidden',
                                            border: '1px solid rgba(255,255,255,0.1)',
                                            cursor: 'pointer'
                                        }} onClick={() => window.open(img, '_blank')}>
                                            <img src={img} alt="Horoscope" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        </div>
                                    ))}
                                    {![profile.horoscope_photo_1, profile.horoscope_photo_2, profile.horoscope_photo_3].some(Boolean) && (
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No horoscope images uploaded.</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}

function DetailItem({ label, value }) {
    return (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{label}</span>
            <span style={{ fontWeight: '500' }}>{value || '-'}</span>
        </div>
    );
}
