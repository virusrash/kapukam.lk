import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import ProfileCard from '../components/ProfileCard';
import { api } from '../api';
import PremiumSelect from '../components/PremiumSelect';
import { SRI_LANKAN_DISTRICTS } from '../constants/districts';

export default function Browse() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [profiles, setProfiles] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [usageStats, setUsageStats] = useState(null);
    const [filters, setFilters] = useState({
        gender: 'All',
        ageMin: '',
        ageMax: '',
        district: '',
    });

    useEffect(() => {
        fetchProfiles();
        fetchUsageStats();
    }, []);

    const fetchUsageStats = async () => {
        try {
            const res = await api.get('/subscription/usage');
            setUsageStats(res.data);
        } catch (err) {
            console.error("Error fetching usage stats:", err);
        }
    };

    const fetchProfiles = async (currentFilters = filters) => {
        setIsLoading(true);
        try {
            const params = new URLSearchParams();
            if (currentFilters.gender && currentFilters.gender !== 'All') params.append('gender', currentFilters.gender);
            if (currentFilters.district) params.append('district', currentFilters.district);

            const res = await api.get(`/profiles/public?${params.toString()}`);
            setProfiles(res.data);
        } catch (err) {
            console.error("Error fetching profiles:", err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleApplyFilters = () => {
        fetchProfiles(filters);
    };

    return (
        <div style={{ paddingTop: '8rem', minHeight: '100vh', paddingBottom: '4rem' }}>
            <div className="container">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{ marginBottom: '2rem', textAlign: 'center' }}
                >
                    <h1 className="text-gradient" style={{ marginBottom: '1rem' }}>{t('browse.title')}</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem' }}>{t('browse.subtitle')}</p>

                    {/* Usage Stats Display */}
                    {usageStats && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '1rem',
                                marginTop: '1rem',
                                padding: '1rem 2rem',
                                background: 'rgba(212, 175, 55, 0.1)',
                                border: '2px solid rgba(212, 175, 55, 0.3)',
                                borderRadius: '20px',
                                backdropFilter: 'blur(10px)'
                            }}
                        >
                            <span style={{ fontSize: '1.5rem' }}>👁️</span>
                            <div style={{ textAlign: 'left' }}>
                                <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.7)', marginBottom: '0.25rem' }}>
                                    Profile Views
                                </div>
                                <div style={{ fontSize: '1.1rem', fontWeight: '700', color: '#d4af37' }}>
                                    {usageStats.views_used} / {usageStats.views_limit === null ? '∞' : usageStats.views_limit}
                                </div>
                            </div>
                            {!usageStats.can_view_more && (
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => navigate('/pricing')}
                                    style={{
                                        padding: '0.5rem 1rem',
                                        background: 'linear-gradient(135deg, #d4af37, #e8a4b8)',
                                        border: 'none',
                                        borderRadius: '10px',
                                        color: '#1a0a1e',
                                        fontWeight: '700',
                                        cursor: 'pointer',
                                        fontSize: '0.9rem'
                                    }}
                                >
                                    🚀 Upgrade
                                </motion.button>
                            )}
                        </motion.div>
                    )}
                </motion.div>

                <div style={{ display: 'flex', gap: '3rem', flexDirection: 'row', alignItems: 'flex-start' }} className="browse-layout">
                    <motion.div
                        className="glass-card"
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        style={{
                            width: '320px',
                            position: 'sticky',
                            top: '120px',
                            height: 'fit-content',
                            padding: '2rem',
                            borderRadius: '30px'
                        }}
                    >
                        <h3 style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                            <span style={{ fontSize: '1.5rem' }}>🔍</span> {t('browse.filterProfiles')}
                        </h3>

                        <PremiumSelect
                            label={t('browse.gender')}
                            value={filters.gender}
                            onChange={(e) => setFilters({ ...filters, gender: e.target.value })}
                            options={[
                                { label: 'All Genders', value: 'All' },
                                { label: 'Male', value: 'Male' },
                                { label: 'Female', value: 'Female' }
                            ]}
                        />

                        <PremiumSelect
                            label={t('browse.district')}
                            value={filters.district}
                            onChange={(e) => setFilters({ ...filters, district: e.target.value })}
                            placeholder="All Districts"
                            options={[
                                { label: 'All Districts', value: '' },
                                ...SRI_LANKAN_DISTRICTS.map(d => ({ label: d, value: d }))
                            ]}
                        />

                        <motion.button
                            className="btn btn-primary"
                            whileHover={{ scale: 1.05, boxShadow: '0 0 20px rgba(212, 175, 55, 0.4)' }}
                            whileTap={{ scale: 0.95 }}
                            style={{
                                width: '100%',
                                marginTop: '1.5rem',
                                height: '55px',
                                fontSize: '1.1rem',
                                borderRadius: '15px'
                            }}
                            onClick={handleApplyFilters}
                        >
                            Apply Filters
                        </motion.button>
                    </motion.div>

                    <div style={{ flex: 1, minWidth: '300px' }}>
                        {isLoading ? (
                            <div className="spinner-container"><div className="spinner" /></div>
                        ) : (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                                {profiles.map((profile, index) => <ProfileCard key={profile.id} profile={profile} index={index} />)}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
