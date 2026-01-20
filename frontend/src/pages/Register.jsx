import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { api } from '../api';
import FloatingHearts from '../components/FloatingHearts';
import PremiumSelect from '../components/PremiumSelect';
import PremiumDateInput from '../components/PremiumDateInput';
import { SRI_LANKAN_DISTRICTS, RELIGIONS } from '../constants/districts';

export default function Register() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [formData, setFormData] = useState({
        // Step 1 - Basic Info
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        confirmPassword: '',
        // Step 2 - Personal Details
        gender: '',
        dateOfBirth: '',
        religion: '',
        caste: '',
        // Step 3 - Location & Contact
        district: '',
        city: '',
        phone: '',
        // Step 4 - Profile Info
        education: '',
        profession: '',
        height: '',
        aboutMe: '',
    });

    const totalSteps = 4;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const isStepValid = (stepNumber) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        switch (stepNumber) {
            case 1:
                return formData.firstName && formData.lastName &&
                    emailRegex.test(formData.email) &&
                    formData.password && formData.confirmPassword &&
                    formData.password === formData.confirmPassword;
            case 2:
                return formData.gender && formData.dateOfBirth && formData.religion && formData.caste;
            case 3:
                return formData.district && formData.city && formData.phone;
            case 4:
                return formData.education && formData.profession && formData.height && formData.aboutMe;
            default:
                return false;
        }
    };

    const nextStep = () => {
        if (step < totalSteps && isStepValid(step)) {
            setStep(step + 1);
        }
    };

    const prevStep = () => {
        if (step > 1) setStep(step - 1);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Final safety check
        if (!isStepValid(1) || !isStepValid(2) || !isStepValid(3) || !isStepValid(4)) {
            alert("Please fill all required fields correctly before submitting.");
            return;
        }

        setIsLoading(true);

        try {
            const payload = {
                // User fields
                full_name: `${formData.firstName} ${formData.lastName}`,
                email: formData.email,
                phone: formData.phone,
                password: formData.password,

                // Profile fields
                gender: formData.gender,
                dob: formData.dateOfBirth,
                district: formData.district,
                religion: formData.religion,
                caste: formData.caste || null,
                city: formData.city,
                education: formData.education,
                profession: formData.profession,
                height: formData.height || null,
                about: formData.aboutMe || null,
                // photo: null // Can add logic later
            };

            await api.post('/auth/register', payload);

            // On success, redirect to login
            setSuccess(true); // Optional: show success message
            setTimeout(() => {
                const params = new URLSearchParams(window.location.search);
                const plan = params.get('plan');
                navigate(plan ? `/login?plan=${plan}` : '/login');
            }, 1500);

        } catch (err) {
            console.error(err);
            // Handle error (show message)
            alert("Registration failed: " + (err.response?.data?.detail || err.message));
        } finally {
            setIsLoading(false);
        }
    };

    const stepVariants = {
        enter: { opacity: 0, x: 50 },
        center: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -50 },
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
                        maxWidth: '550px',
                        padding: '2.5rem',
                    }}
                >
                    {/* Header */}
                    <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                        <motion.span
                            style={{ fontSize: '2.5rem', display: 'block', marginBottom: '0.5rem' }}
                            animate={{ scale: [1, 1.1, 1] }}
                            transition={{ duration: 2, repeat: Infinity }}
                        >
                            💕
                        </motion.span>
                        <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>
                            {t('register.title')}
                        </h1>
                        <p style={{ color: 'var(--text-secondary)' }}>
                            {t('register.subtitle')}
                        </p>
                    </div>

                    {/* Progress Bar */}
                    <div style={{ marginBottom: '2rem' }}>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            marginBottom: '0.5rem',
                        }}>
                            {[1, 2, 3, 4].map((s) => (
                                <motion.div
                                    key={s}
                                    animate={{ scale: step === s ? 1.1 : 1 }}
                                    style={{
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: '50%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        background: step >= s
                                            ? 'linear-gradient(135deg, #d4af37, #e8a4b8)'
                                            : 'var(--glass-bg)',
                                        border: '2px solid',
                                        borderColor: step >= s ? 'transparent' : 'var(--glass-border)',
                                        color: step >= s ? '#1a0a1e' : 'var(--text-secondary)',
                                        fontWeight: 600,
                                        transition: 'all 0.3s ease',
                                    }}
                                >
                                    {step > s ? '✓' : s}
                                </motion.div>
                            ))}
                        </div>
                        <div style={{
                            height: '4px',
                            background: 'var(--glass-bg)',
                            borderRadius: '4px',
                            overflow: 'hidden',
                        }}>
                            <motion.div
                                initial={{ width: '0%' }}
                                animate={{ width: `${(step / totalSteps) * 100}%` }}
                                transition={{ duration: 0.3 }}
                                style={{
                                    height: '100%',
                                    background: 'linear-gradient(90deg, #d4af37, #e8a4b8)',
                                }}
                            />
                        </div>
                    </div>

                    {/* Form Steps */}
                    <form onSubmit={handleSubmit}>
                        <AnimatePresence mode="wait">
                            {/* Step 1 - Basic Info */}
                            {step === 1 && (
                                <motion.div
                                    key="step1"
                                    variants={stepVariants}
                                    initial="enter"
                                    animate="center"
                                    exit="exit"
                                    transition={{ duration: 0.3 }}
                                >
                                    <h3 style={{ marginBottom: '1.5rem', color: 'var(--color-accent-gold)' }}>
                                        📝 {t('register.step1.title')}
                                    </h3>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                        <div className="form-group">
                                            <label className="form-label">{t('register.firstName')}</label>
                                            <input
                                                type="text"
                                                name="firstName"
                                                value={formData.firstName}
                                                onChange={handleChange}
                                                className="form-input"
                                                required
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">{t('register.lastName')}</label>
                                            <input
                                                type="text"
                                                name="lastName"
                                                value={formData.lastName}
                                                onChange={handleChange}
                                                className="form-input"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">{t('register.email')}</label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            className="form-input"
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">{t('register.password')}</label>
                                        <input
                                            type="password"
                                            name="password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            className="form-input"
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">{t('register.confirmPassword')}</label>
                                        <input
                                            type="password"
                                            name="confirmPassword"
                                            value={formData.confirmPassword}
                                            onChange={handleChange}
                                            className="form-input"
                                            style={{ borderColor: formData.confirmPassword && formData.password !== formData.confirmPassword ? '#ff3b30' : '' }}
                                            required
                                        />
                                        {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                                            <p style={{ color: '#ff3b30', fontSize: '0.8rem', marginTop: '4px' }}>Passwords do not match</p>
                                        )}
                                    </div>
                                </motion.div>
                            )}

                            {/* Step 2 - Personal Details */}
                            {step === 2 && (
                                <motion.div
                                    key="step2"
                                    variants={stepVariants}
                                    initial="enter"
                                    animate="center"
                                    exit="exit"
                                    transition={{ duration: 0.3 }}
                                >
                                    <h3 style={{ marginBottom: '1.5rem', color: 'var(--color-accent-gold)' }}>
                                        👤 {t('register.step2.title')}
                                    </h3>

                                    <div className="form-group">
                                        <label className="form-label">{t('register.gender')}</label>
                                        <div style={{ display: 'flex', gap: '1rem' }}>
                                            {['Male', 'Female'].map((g) => (
                                                <motion.button
                                                    key={g}
                                                    type="button"
                                                    onClick={() => setFormData(prev => ({ ...prev, gender: g }))}
                                                    whileHover={{ scale: 1.02 }}
                                                    whileTap={{ scale: 0.98 }}
                                                    style={{
                                                        flex: 1,
                                                        padding: '1rem',
                                                        background: formData.gender === g
                                                            ? 'linear-gradient(135deg, #d4af37, #e8a4b8)'
                                                            : 'var(--glass-bg)',
                                                        border: '1px solid var(--glass-border)',
                                                        borderRadius: 'var(--radius-md)',
                                                        color: formData.gender === g ? '#1a0a1e' : 'var(--text-primary)',
                                                        cursor: 'pointer',
                                                        fontWeight: 600,
                                                    }}
                                                >
                                                    {g === 'Male' ? '👨' : '👩'} {t(`register.${g.toLowerCase()}`)}
                                                </motion.button>
                                            ))}
                                        </div>
                                    </div>

                                    <PremiumDateInput
                                        label={t('register.dateOfBirth')}
                                        name="dateOfBirth"
                                        value={formData.dateOfBirth}
                                        onChange={handleChange}
                                        required
                                    />

                                    <PremiumSelect
                                        label={t('register.religion')}
                                        value={formData.religion}
                                        onChange={(e) => setFormData({ ...formData, religion: e.target.value })}
                                        placeholder={t('register.selectReligion')}
                                        options={RELIGIONS}
                                    />

                                    <div className="form-group">
                                        <label className="form-label">{t('register.caste')}</label>
                                        <input
                                            type="text"
                                            name="caste"
                                            value={formData.caste}
                                            onChange={handleChange}
                                            className="form-input"
                                        />
                                    </div>
                                </motion.div>
                            )}

                            {/* Step 3 - Location */}
                            {step === 3 && (
                                <motion.div
                                    key="step3"
                                    variants={stepVariants}
                                    initial="enter"
                                    animate="center"
                                    exit="exit"
                                    transition={{ duration: 0.3 }}
                                >
                                    <h3 style={{ marginBottom: '1.5rem', color: 'var(--color-accent-gold)' }}>
                                        📍 {t('register.step3.title')}
                                    </h3>

                                    <PremiumSelect
                                        label={t('register.district')}
                                        value={formData.district}
                                        onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                                        placeholder={t('register.selectDistrict')}
                                        options={SRI_LANKAN_DISTRICTS}
                                    />

                                    <div className="form-group">
                                        <label className="form-label">{t('register.city')}</label>
                                        <input
                                            type="text"
                                            name="city"
                                            value={formData.city}
                                            onChange={handleChange}
                                            className="form-input"
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">{t('register.phone')}</label>
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            className="form-input"
                                            placeholder="+94 XX XXX XXXX"
                                            required
                                        />
                                    </div>
                                </motion.div>
                            )}

                            {/* Step 4 - Profile Info */}
                            {step === 4 && (
                                <motion.div
                                    key="step4"
                                    variants={stepVariants}
                                    initial="enter"
                                    animate="center"
                                    exit="exit"
                                    transition={{ duration: 0.3 }}
                                >
                                    <h3 style={{ marginBottom: '1.5rem', color: 'var(--color-accent-gold)' }}>
                                        ✨ {t('register.step4.title')}
                                    </h3>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                        <div className="form-group">
                                            <label className="form-label">{t('register.education')}</label>
                                            <input
                                                type="text"
                                                name="education"
                                                value={formData.education}
                                                onChange={handleChange}
                                                className="form-input"
                                                required
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">{t('register.profession')}</label>
                                            <input
                                                type="text"
                                                name="profession"
                                                value={formData.profession}
                                                onChange={handleChange}
                                                className="form-input"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">{t('register.height')}</label>
                                        <input
                                            type="text"
                                            name="height"
                                            value={formData.height}
                                            onChange={handleChange}
                                            className="form-input"
                                            placeholder="e.g., 5ft 8in"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">{t('register.aboutMe')}</label>
                                        <textarea
                                            name="aboutMe"
                                            value={formData.aboutMe}
                                            onChange={handleChange}
                                            className="form-input"
                                            rows={4}
                                            placeholder={t('register.aboutMePlaceholder')}
                                            style={{ resize: 'vertical' }}
                                        />
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Navigation Buttons */}
                        <div style={{
                            display: 'flex',
                            gap: '1rem',
                            marginTop: '2rem',
                            justifyContent: 'space-between',
                        }}>
                            {step > 1 && (
                                <motion.button
                                    type="button"
                                    onClick={prevStep}
                                    className="btn btn-secondary"
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    style={{ flex: 1 }}
                                >
                                    ← {t('register.back')}
                                </motion.button>
                            )}

                            {step < totalSteps ? (
                                <motion.button
                                    type="button"
                                    onClick={nextStep}
                                    className="btn btn-primary"
                                    disabled={!isStepValid(step)}
                                    whileHover={isStepValid(step) ? { scale: 1.02 } : {}}
                                    whileTap={isStepValid(step) ? { scale: 0.98 } : {}}
                                    style={{
                                        flex: step === 1 ? 1 : 1,
                                        marginLeft: step === 1 ? 'auto' : 0,
                                        opacity: isStepValid(step) ? 1 : 0.5,
                                        cursor: isStepValid(step) ? 'pointer' : 'not-allowed'
                                    }}
                                >
                                    {t('register.next')} →
                                </motion.button>
                            ) : (
                                <motion.button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={isLoading || !isStepValid(4)}
                                    whileHover={(isLoading || !isStepValid(4)) ? {} : { scale: 1.02 }}
                                    whileTap={(isLoading || !isStepValid(4)) ? {} : { scale: 0.98 }}
                                    style={{
                                        flex: 1,
                                        opacity: (isLoading || !isStepValid(4)) ? 0.5 : 1,
                                        cursor: (isLoading || !isStepValid(4)) ? 'not-allowed' : 'pointer'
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
                                        <>✨ {t('register.submit')}</>
                                    )}
                                </motion.button>
                            )}
                        </div>
                    </form>

                    {/* Login Link */}
                    <p style={{
                        textAlign: 'center',
                        marginTop: '2rem',
                        color: 'var(--text-secondary)',
                    }}>
                        {t('register.haveAccount')}{' '}
                        <Link
                            to="/login"
                            style={{ color: 'var(--color-accent-gold)', textDecoration: 'none', fontWeight: 600 }}
                        >
                            {t('register.loginNow')}
                        </Link>
                    </p>
                </motion.div>
            </div>
        </>
    );
}
