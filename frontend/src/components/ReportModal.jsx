import { useState } from 'react';
import { motion } from 'framer-motion';

export default function ReportModal({ isOpen, onClose, onSubmit, reportingUser }) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        const reason = e.target.reason.value;
        const description = e.target.description.value;

        try {
            await onSubmit(reason, description);
            setIsSuccess(true);
            // Auto close after 2 seconds
            setTimeout(() => {
                setIsSuccess(false);
                onClose();
            }, 2000);
        } catch (error) {
            setIsSubmitting(false);
        }
    };

    // Success State
    if (isSuccess) {
        return (
            <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                background: 'rgba(0, 0, 0, 0.6)',
                backdropFilter: 'blur(8px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1000
            }}>
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="glass"
                    style={{
                        background: 'rgba(30, 30, 40, 0.95)',
                        borderRadius: '24px',
                        padding: '3rem',
                        textAlign: 'center',
                        border: '1px solid rgba(0, 230, 118, 0.3)',
                        boxShadow: '0 20px 50px rgba(0,0,0,0.5)'
                    }}
                >
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
                        style={{ fontSize: '4rem', marginBottom: '1rem' }}
                    >
                        ✅
                    </motion.div>
                    <h2 style={{ color: '#00e676', marginBottom: '0.5rem' }}>Report Submitted!</h2>
                    <p style={{ color: 'var(--text-muted)' }}>Admin will review this report shortly.</p>
                </motion.div>
            </div>
        );
    }

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(0, 0, 0, 0.6)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
        }}>
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="glass"
                style={{
                    background: 'rgba(30, 30, 40, 0.95)',
                    borderRadius: '24px',
                    padding: '2rem',
                    width: '90%',
                    maxWidth: '500px',
                    border: '1px solid rgba(255, 59, 48, 0.3)',
                    boxShadow: '0 20px 50px rgba(0,0,0,0.5)'
                }}
            >
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🛡️</div>
                    <h2 style={{ color: '#fff', marginBottom: '0.5rem' }}>Report Profile</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                        Help us keep the community safe. Why are you reporting {reportingUser}?
                    </p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Reason</label>
                        <select
                            name="reason"
                            required
                            disabled={isSubmitting}
                            style={{
                                width: '100%',
                                padding: '1rem',
                                borderRadius: '12px',
                                background: 'rgba(0,0,0,0.3)',
                                border: '1px solid var(--glass-border)',
                                color: '#fff',
                                fontSize: '1rem',
                                outline: 'none'
                            }}
                        >
                            <option value="spam">Spam / Fake Profile</option>
                            <option value="inappropriate">Inappropriate Content</option>
                            <option value="harassment">Harassment</option>
                            <option value="scam">Scam / Fraud</option>
                            <option value="other">Other</option>
                        </select>
                    </div>

                    <div style={{ marginBottom: '2rem' }}>
                        <label style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Description (Optional)</label>
                        <textarea
                            name="description"
                            rows="4"
                            disabled={isSubmitting}
                            placeholder="Please provide more details..."
                            style={{
                                width: '100%',
                                padding: '1rem',
                                borderRadius: '12px',
                                background: 'rgba(0,0,0,0.3)',
                                border: '1px solid var(--glass-border)',
                                color: '#fff',
                                fontSize: '1rem',
                                outline: 'none',
                                resize: 'none'
                            }}
                        />
                    </div>

                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSubmitting}
                            style={{
                                flex: 1,
                                padding: '1rem',
                                borderRadius: '12px',
                                background: 'transparent',
                                border: '1px solid var(--glass-border)',
                                color: 'var(--text-muted)',
                                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                                fontSize: '1rem',
                                opacity: isSubmitting ? 0.5 : 1
                            }}
                        >
                            Cancel
                        </button>
                        <motion.button
                            whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                            whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                            type="submit"
                            disabled={isSubmitting}
                            style={{
                                flex: 1,
                                padding: '1rem',
                                borderRadius: '12px',
                                background: isSubmitting
                                    ? 'rgba(255, 107, 107, 0.5)'
                                    : 'linear-gradient(135deg, #ff6b6b 0%, #ff3b30 100%)',
                                border: 'none',
                                color: '#fff',
                                fontWeight: 'bold',
                                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                                fontSize: '1rem',
                                boxShadow: isSubmitting ? 'none' : '0 4px 15px rgba(255, 59, 48, 0.4)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.5rem'
                            }}
                        >
                            {isSubmitting ? (
                                <>
                                    <motion.span
                                        animate={{ rotate: 360 }}
                                        transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                                    >
                                        ⏳
                                    </motion.span>
                                    Submitting...
                                </>
                            ) : (
                                'Submit Report'
                            )}
                        </motion.button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
}
