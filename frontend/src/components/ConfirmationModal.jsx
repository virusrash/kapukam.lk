import { motion, AnimatePresence } from 'framer-motion';

export default function ConfirmationModal({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = "Confirm",
    cancelText = "Cancel",
    type = "info", // info, warning, danger, success
    showInput = false,
    inputPlaceholder = ""
}) {
    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        const value = showInput ? e.target.elements.inputValue.value : null;
        onConfirm(value);
    };

    const getColors = () => {
        switch (type) {
            case 'danger': return { bg: 'rgba(255, 59, 48, 0.1)', border: '#ff3b30', text: '#ff3b30', btn: '#ff3b30' };
            case 'warning': return { bg: 'rgba(255, 204, 0, 0.1)', border: '#ffcc00', text: '#ffcc00', btn: '#ffcc00' };
            case 'success': return { bg: 'rgba(52, 199, 89, 0.1)', border: '#34c759', text: '#34c759', btn: '#34c759' };
            default: return { bg: 'rgba(10, 132, 255, 0.1)', border: '#0a84ff', text: '#0a84ff', btn: '#0a84ff' };
        }
    };

    const colors = getColors();

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(0, 0, 0, 0.7)',
            backdropFilter: 'blur(5px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1100
        }}>
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                onClick={(e) => e.stopPropagation()}
                className="glass"
                style={{
                    padding: '2rem',
                    borderRadius: '24px',
                    width: '90%',
                    maxWidth: '400px',
                    background: 'rgba(30, 30, 40, 0.95)',
                    border: `1px solid ${colors.border}`,
                    boxShadow: `0 0 40px ${colors.bg}`
                }}
            >
                <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: '#fff' }}>{title}</h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: '1.5' }}>
                    {message}
                </p>

                <form onSubmit={handleSubmit}>
                    {showInput && (
                        <div style={{ marginBottom: '1.5rem' }}>
                            <input
                                name="inputValue"
                                autoFocus
                                required
                                placeholder={inputPlaceholder}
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
                            />
                        </div>
                    )}

                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button
                            type="button"
                            onClick={onClose}
                            style={{
                                flex: 1,
                                padding: '1rem',
                                borderRadius: '12px',
                                background: 'transparent',
                                border: '1px solid var(--glass-border)',
                                color: 'var(--text-muted)',
                                cursor: 'pointer',
                                fontSize: '1rem'
                            }}
                        >
                            {cancelText}
                        </button>
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            type="submit"
                            style={{
                                flex: 1,
                                padding: '1rem',
                                borderRadius: '12px',
                                background: colors.btn, // specialized color
                                border: 'none',
                                color: type === 'warning' ? '#000' : '#fff', // warning needs dark text
                                fontWeight: 'bold',
                                cursor: 'pointer',
                                fontSize: '1rem'
                            }}
                        >
                            {confirmText}
                        </motion.button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
}
