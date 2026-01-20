import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../api';

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1
        }
    }
};

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
};

export default function Profile() {
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [formData, setFormData] = useState({});

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }
            api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

            const res = await api.get('/profiles/me');
            setProfile(res.data);
            setFormData(res.data);
        } catch (err) {
            console.error(err);
            if (err.response?.status === 401) {
                navigate('/login');
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        window.dispatchEvent(new Event('auth-change'));
        navigate('/login');
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handlePhotoUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, photo: reader.result }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleHoroscopeUpload = (e, index) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, [`horoscope_photo_${index}`]: reader.result }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = async () => {
        try {
            setIsLoading(true);
            const { user, id, user_id, ...updateData } = formData; // Exclude non-updatable fields
            const res = await api.post('/profiles/me', updateData);
            setProfile(res.data);
            setIsEditing(false);

            // Check for next redirection (e.g. to pricing)
            const params = new URLSearchParams(window.location.search);
            if (params.get('next') === 'pricing') {
                navigate('/pricing');
            }

            alert("Profile updated successfully!");
        } catch (err) {
            console.error(err);
            alert("Failed to update profile");
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading && !profile) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#0a050f' }}>
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                    style={{ fontSize: '3rem', marginBottom: '1rem' }}
                >
                    💍
                </motion.div>
                <p style={{ color: 'var(--color-accent-gold)', fontWeight: '600', letterSpacing: '1px' }}>LOADING YOUR PORTFOLIO...</p>
            </div>
        );
    }

    if (!profile) return null;

    // Simplified View for Super Adim / Admin
    if (profile?.user?.role === 'super_admin' || profile?.user?.role === 'admin') {
        return (
            <div style={{
                minHeight: '100vh',
                background: 'linear-gradient(135deg, #1a0a1e 0%, #2d1b3d 50%, #1a0a1e 100%)',
                padding: '2rem',
                fontFamily: "'Inter', sans-serif",
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    style={{
                        background: 'rgba(255, 255, 255, 0.05)',
                        backdropFilter: 'blur(20px)',
                        borderRadius: '30px',
                        padding: '4rem',
                        textAlign: 'center',
                        maxWidth: '500px',
                        width: '100%',
                        border: '1px solid rgba(255,255,255,0.1)',
                        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)'
                    }}
                >
                    <div style={{ position: 'relative', display: 'inline-block', marginBottom: '2rem' }}>
                        <div style={{
                            width: '150px',
                            height: '150px',
                            borderRadius: '50%',
                            overflow: 'hidden',
                            border: '4px solid #d4af37',
                            boxShadow: '0 0 30px rgba(212, 175, 55, 0.3)',
                            margin: '0 auto'
                        }}>
                            <img
                                src={formData.photo || "https://via.placeholder.com/150"}
                                alt="Admin Profile"
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                        </div>
                        <label htmlFor="admin-photo-upload" style={{
                            position: 'absolute',
                            bottom: '0',
                            right: '0',
                            background: '#d4af37',
                            color: '#000',
                            borderRadius: '50%',
                            width: '40px',
                            height: '40px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            boxShadow: '0 5px 15px rgba(0,0,0,0.3)'
                        }}>
                            📷
                            <input
                                id="admin-photo-upload"
                                type="file"
                                accept="image/*"
                                onChange={handlePhotoUpload}
                                style={{ display: 'none' }}
                            />
                        </label>
                    </div>

                    <h1 style={{
                        fontSize: '2.5rem',
                        fontWeight: '800',
                        marginBottom: '0.5rem',
                        background: 'linear-gradient(to right, #fff, #b8c6db)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent'
                    }}>
                        {profile.user.full_name}
                    </h1>

                    <div style={{
                        display: 'inline-block',
                        padding: '0.5rem 1.5rem',
                        background: 'rgba(212, 175, 55, 0.1)',
                        border: '1px solid rgba(212, 175, 55, 0.3)',
                        borderRadius: '20px',
                        color: '#d4af37',
                        fontWeight: '600',
                        fontSize: '0.9rem',
                        marginBottom: '2rem'
                    }}>
                        {profile.user.role === 'super_admin' ? 'Super Administrator' : 'Administrator'}
                    </div>

                    <div style={{
                        background: 'rgba(255,255,255,0.03)',
                        padding: '1.5rem',
                        borderRadius: '20px',
                        marginBottom: '2rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '1rem'
                    }}>
                        <span style={{ fontSize: '1.2rem' }}>📧</span>
                        <span style={{ fontSize: '1.1rem', color: 'rgba(255,255,255,0.8)' }}>{profile.user.email}</span>
                    </div>

                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleSave}
                        className="btn"
                        style={{
                            background: 'linear-gradient(135deg, #d4af37, #f6e27a)',
                            color: '#000',
                            padding: '1rem 2rem',
                            borderRadius: '16px',
                            fontWeight: '700',
                            border: 'none',
                            width: '100%',
                            fontSize: '1.1rem'
                        }}
                    >
                        Save Changes
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleLogout}
                        className="btn"
                        style={{
                            background: 'rgba(255,255,255,0.05)',
                            color: '#fff',
                            marginTop: '1rem',
                            padding: '1rem 2rem',
                            borderRadius: '16px',
                            fontWeight: '600',
                            border: '1px solid rgba(255,255,255,0.1)',
                            width: '100%'
                        }}
                    >
                        Logout
                    </motion.button>
                </motion.div>
            </div>
        );
    }

    return (
        <div style={{
            paddingTop: '120px',
            minHeight: '100vh',
            paddingBottom: '5rem',
            background: 'radial-gradient(circle at top right, rgba(157, 78, 221, 0.1) 0%, transparent 40%), radial-gradient(circle at bottom left, rgba(212, 175, 55, 0.05) 0%, transparent 40%)',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Animated Background Elements */}
            <motion.div
                animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.1, 0.2, 0.1]
                }}
                transition={{ duration: 10, repeat: Infinity }}
                style={{
                    position: 'absolute', top: '10%', right: '-5%', width: '400px', height: '400px',
                    background: 'var(--color-accent-rose)', filter: 'blur(100px)', borderRadius: '50%', zIndex: -1
                }}
            />

            <div className="container">
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    style={{ maxWidth: '1100px', margin: '0 auto' }}
                >
                    {/* Header Section */}
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-end',
                        marginBottom: '3rem',
                        padding: '0 1rem'
                    }}>
                        <motion.div variants={itemVariants}>
                            <h1 style={{
                                fontSize: '3.5rem',
                                fontWeight: '900',
                                margin: 0,
                                lineHeight: '1',
                                background: 'linear-gradient(to right, #fff, var(--color-accent-gold))',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                letterSpacing: '-2px'
                            }}>
                                MY PROFILE
                            </h1>
                            <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', fontSize: '1.1rem', fontWeight: '500' }}>
                                Manage your premium matches and personal details
                            </p>
                        </motion.div>

                        <motion.div variants={itemVariants} style={{ display: 'flex', gap: '1rem' }}>
                            <motion.button
                                whileHover={{ scale: 1.05, boxShadow: '0 0 20px rgba(212, 175, 55, 0.3)' }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => {
                                    if (profile.user?.plan_type && profile.user.plan_type !== 'none') {
                                        navigate('/browse');
                                    } else {
                                        navigate('/pricing');
                                    }
                                }}
                                className="btn"
                                style={{
                                    background: 'linear-gradient(135deg, #d4af37, #f6e27a)',
                                    color: '#000',
                                    padding: '0.8rem 1.5rem',
                                    borderRadius: '16px',
                                    fontWeight: '700',
                                    border: 'none'
                                }}
                            >
                                🔍 Browse Profiles
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.05, background: 'rgba(255,255,255,0.1)' }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => navigate('/pricing')}
                                className="btn"
                                style={{
                                    background: 'rgba(255,255,255,0.05)',
                                    color: '#fff',
                                    padding: '0.8rem 1.5rem',
                                    borderRadius: '16px',
                                    border: '1px solid rgba(255,255,255,0.1)'
                                }}
                            >
                                💎 Change Plan
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.05, background: 'rgba(255,255,255,0.1)' }}
                                whileTap={{ scale: 0.95 }}
                                onClick={handleLogout}
                                className="btn"
                                style={{
                                    background: 'rgba(255,255,255,0.05)',
                                    color: '#fff',
                                    padding: '0.8rem 1.5rem',
                                    borderRadius: '16px',
                                    border: '1px solid rgba(255,255,255,0.1)'
                                }}
                            >
                                Logout
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.05, boxShadow: '0 10px 30px rgba(102, 16, 242, 0.4)' }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                                className="btn btn-primary"
                                style={{
                                    padding: '0.8rem 2rem',
                                    borderRadius: '16px',
                                    fontWeight: '700'
                                }}
                            >
                                {isEditing ? '💾 Save Portfolio' : '✏️ Edit Profile'}
                            </motion.button>
                        </motion.div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 2fr', gap: '2rem' }}>
                        {/* Left Column: Identity Card */}
                        <motion.div variants={itemVariants}>
                            <div className="glass-card" style={{
                                padding: '2.5rem',
                                textAlign: 'center',
                                height: '100%',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                borderRadius: '32px',
                                border: '1px solid rgba(212, 175, 55, 0.2)',
                                boxShadow: '0 20px 50px rgba(0,0,0,0.3)'
                            }}>
                                <div style={{ position: 'relative', marginBottom: '2rem' }}>
                                    <motion.div
                                        whileHover={{ scale: 1.02 }}
                                        style={{
                                            width: '200px',
                                            height: '200px',
                                            borderRadius: '30px',
                                            overflow: 'hidden',
                                            border: '3px solid var(--color-accent-gold)',
                                            boxShadow: '0 15px 35px rgba(212, 175, 55, 0.2)',
                                            position: 'relative'
                                        }}
                                    >
                                        <img
                                            src={formData.photo || "https://via.placeholder.com/200"}
                                            alt="Profile"
                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                        />
                                        {isEditing && (
                                            <motion.label
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                htmlFor="photo-upload"
                                                style={{
                                                    position: 'absolute', inset: 0,
                                                    background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    cursor: 'pointer', transition: '0.3s'
                                                }}
                                            >
                                                <span style={{ color: '#fff', fontSize: '1rem', fontWeight: '700' }}>📸 Change</span>
                                                <input
                                                    id="photo-upload"
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={handlePhotoUpload}
                                                    style={{ display: 'none' }}
                                                />
                                            </motion.label>
                                        )}
                                    </motion.div>
                                    <motion.div
                                        animate={{ scale: [1, 1.2, 1] }}
                                        transition={{ duration: 3, repeat: Infinity }}
                                        style={{
                                            position: 'absolute', bottom: '-10px', right: '-10px',
                                            background: 'var(--color-accent-gold)', color: '#000',
                                            padding: '8px 15px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: '900'
                                        }}
                                    >
                                        VERIFIED
                                    </motion.div>
                                </div>

                                <h2 style={{ fontSize: '1.8rem', margin: '0 0 0.5rem', fontWeight: '800', letterSpacing: '-0.5px' }}>{profile.user?.full_name}</h2>
                                <p style={{ color: 'var(--color-accent-gold)', fontWeight: '600', marginBottom: '2rem', fontSize: '0.9rem', opacity: 0.8 }}>{profile.user?.email}</p>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', width: '100%', marginBottom: '2rem' }}>
                                    <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                        <div style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--color-accent-gold)' }}>12</div>
                                        <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', fontWeight: '700' }}>MATCHES</div>
                                    </div>
                                    <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                        <div style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--color-accent-rose)' }}>84</div>
                                        <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', fontWeight: '700' }}>VIEWS</div>
                                    </div>
                                </div>

                                <div style={{
                                    width: '100%',
                                    padding: '1.5rem',
                                    background: 'linear-gradient(to bottom, rgba(255,255,255,0.05), transparent)',
                                    borderRadius: '24px',
                                    border: '1px solid rgba(255,255,255,0.05)',
                                    textAlign: 'left'
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.8rem' }}>
                                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Status</span>
                                        <span style={{ color: '#4caf50', fontWeight: '700', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                            <motion.span animate={{ opacity: [1, 0.4, 1] }} transition={{ duration: 2, repeat: Infinity }}>●</motion.span> Active Portfolio
                                        </span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Member Since</span>
                                        <span style={{ color: '#fff', fontWeight: '600', fontSize: '0.85rem' }}>Jan 2026</span>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Right Column: Details Dashboard */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                            <motion.div variants={itemVariants} className="glass-card" style={{ padding: '2.5rem', borderRadius: '40px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                <h3 style={{ fontSize: '1.6rem', color: 'var(--color-accent-gold)', marginBottom: '2.5rem', display: 'flex', alignItems: 'center', gap: '0.8rem', fontWeight: '800' }}>
                                    <span style={{ filter: 'drop-shadow(0 0 10px var(--color-accent-gold))' }}>👤</span> Personal Portfolio
                                </h3>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1.5rem' }}>
                                    {[
                                        { id: 'gender', label: 'Gender', icon: '⚤' },
                                        { id: 'dob', label: 'Date of Birth', icon: '📅' },
                                        { id: 'religion', label: 'Religion', icon: '☸️' },
                                        { id: 'caste', label: 'Caste', icon: '🤝' },
                                        { id: 'district', label: 'District', icon: '📍' },
                                        { id: 'city', label: 'City', icon: '🏙️' },
                                        { id: 'education', label: 'Education', icon: '🎓' },
                                        { id: 'profession', label: 'Profession', icon: '💼' },
                                        { id: 'height', label: 'Height', icon: '📏' }
                                    ].map(field => (
                                        <div key={field.id} style={{ position: 'relative' }}>
                                            <label style={{
                                                display: 'block',
                                                fontSize: '0.8rem',
                                                color: 'rgba(255,255,255,0.4)',
                                                marginBottom: '0.6rem',
                                                fontWeight: '700',
                                                letterSpacing: '0.5px'
                                            }}>
                                                {field.icon} {field.label.toUpperCase()}
                                            </label>
                                            {isEditing ? (
                                                <input
                                                    type={field.id === 'dob' ? 'date' : 'text'}
                                                    name={field.id}
                                                    value={formData[field.id] || ''}
                                                    onChange={handleChange}
                                                    className="form-input"
                                                    style={{
                                                        padding: '1rem',
                                                        borderRadius: '16px',
                                                        background: 'rgba(0,0,0,0.2)',
                                                        border: '1px solid rgba(212, 175, 55, 0.2)'
                                                    }}
                                                />
                                            ) : (
                                                <motion.div
                                                    whileHover={{ y: -3, backgroundColor: 'rgba(255,255,255,0.05)' }}
                                                    style={{
                                                        padding: '1rem 1.2rem',
                                                        background: 'rgba(255,255,255,0.02)',
                                                        borderRadius: '18px',
                                                        border: '1px solid rgba(255,255,255,0.05)',
                                                        color: '#fff',
                                                        fontWeight: '600',
                                                        fontSize: '1.05rem',
                                                        transition: 'all 0.3s ease'
                                                    }}
                                                >
                                                    {field.id === 'dob' && formData[field.id]
                                                        ? new Date(formData[field.id]).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
                                                        : (formData[field.id] || '(Not set)')}
                                                </motion.div>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                <div style={{ marginTop: '2rem' }}>
                                    <label style={{
                                        display: 'block',
                                        fontSize: '0.85rem',
                                        color: 'var(--text-secondary)',
                                        marginBottom: '0.5rem',
                                        fontWeight: '600'
                                    }}>
                                        📝 About Me
                                    </label>
                                    {isEditing ? (
                                        <textarea
                                            name="about"
                                            value={formData.about || ''}
                                            onChange={handleChange}
                                            className="form-input"
                                            rows={4}
                                            style={{ padding: '1rem', borderRadius: '16px' }}
                                        />
                                    ) : (
                                        <div style={{
                                            padding: '1.5rem',
                                            background: 'rgba(255,255,255,0.03)',
                                            borderRadius: '20px',
                                            border: '1px solid rgba(255,255,255,0.05)',
                                            color: '#ccc',
                                            lineHeight: '1.7',
                                            fontStyle: formData.about ? 'normal' : 'italic'
                                        }}>
                                            {formData.about || 'Tell the world about your secondary self...'}
                                        </div>
                                    )}
                                </div>
                            </motion.div>

                            {/* Horoscope Section */}
                            <motion.div variants={itemVariants} className="glass-card" style={{ padding: '2.5rem', borderRadius: '32px' }}>
                                <h3 style={{ fontSize: '1.4rem', color: 'var(--color-accent-gold)', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                                    <span>✨</span> Horoscope Artifacts
                                </h3>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                                    {[1, 2].map(num => (
                                        <div key={num} style={{ position: 'relative' }}>
                                            <motion.div
                                                whileHover={{ scale: 1.02, rotate: num === 1 ? -1 : 1 }}
                                                style={{
                                                    aspectRatio: '3/4',
                                                    background: 'rgba(255,255,255,0.03)',
                                                    borderRadius: '24px',
                                                    overflow: 'hidden',
                                                    border: '2px dashed rgba(212, 175, 55, 0.2)',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    position: 'relative',
                                                    cursor: isEditing ? 'pointer' : 'default'
                                                }}
                                            >
                                                {formData[`horoscope_photo_${num}`] ? (
                                                    <img
                                                        src={formData[`horoscope_photo_${num}`]}
                                                        alt={`Horoscope ${num}`}
                                                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                                    />
                                                ) : (
                                                    <div style={{ textAlign: 'center', opacity: 0.5 }}>
                                                        <span style={{ fontSize: '2.5rem', display: 'block' }}>📄</span>
                                                        <span style={{ fontSize: '0.8rem' }}>Empty Slot {num}</span>
                                                    </div>
                                                )}

                                                {isEditing && (
                                                    <motion.label
                                                        whileHover={{ opacity: 1 }}
                                                        htmlFor={`horoscope-upload-${num}`}
                                                        style={{
                                                            position: 'absolute', inset: 0,
                                                            background: 'rgba(212, 175, 55, 0.1)', backdropFilter: 'blur(10px)',
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                            cursor: 'pointer', opacity: 0, transition: '0.3s'
                                                        }}
                                                    >
                                                        <span style={{ color: 'var(--color-accent-gold)', fontWeight: '800' }}>📤 UPLOAD PAGE {num}</span>
                                                        <input
                                                            id={`horoscope-upload-${num}`}
                                                            type="file"
                                                            accept="image/*"
                                                            onChange={(e) => handleHoroscopeUpload(e, num)}
                                                            style={{ display: 'none' }}
                                                        />
                                                    </motion.label>
                                                )}
                                            </motion.div>
                                            <p style={{ textAlign: 'center', marginTop: '1rem', fontWeight: '700', fontSize: '0.8rem', opacity: 0.5 }}>ARTIFACT PAGE {num}</p>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
