import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function PremiumSelect({ label, value, options, onChange, placeholder = "Select option" }) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const selectedOption = options.find(opt => opt.value === value) || options.find(opt => opt === value);
    const displayValue = typeof selectedOption === 'object' ? selectedOption.label : selectedOption;

    return (
        <div className="form-group" style={{ position: 'relative' }} ref={dropdownRef}>
            {label && <label className="form-label">{label}</label>}

            <motion.div
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => setIsOpen(!isOpen)}
                style={{
                    width: '100%',
                    padding: 'var(--space-md) var(--space-lg)',
                    background: 'var(--glass-bg)',
                    border: isOpen ? '1px solid var(--color-accent-gold)' : '1px solid var(--glass-border)',
                    borderRadius: 'var(--radius-md)',
                    color: value ? 'var(--text-primary)' : 'var(--text-muted)',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    backdropFilter: 'var(--glass-blur)',
                    WebkitBackdropFilter: 'var(--glass-blur)',
                    transition: 'border-color 0.3s ease'
                }}
            >
                <span>{displayValue || placeholder}</span>
                <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                    style={{ fontSize: '0.8rem', opacity: 0.7 }}
                >
                    ▼
                </motion.span>
            </motion.div>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 5, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="premium-dropdown-list"
                        style={{
                            position: 'absolute',
                            top: '100%',
                            left: 0,
                            right: 0,
                            zIndex: 1000,
                            background: 'rgba(26, 18, 37, 0.95)',
                            backdropFilter: 'blur(20px)',
                            WebkitBackdropFilter: 'blur(20px)',
                            border: '1px solid var(--glass-border)',
                            borderRadius: 'var(--radius-md)',
                            boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
                            maxHeight: '300px',
                            overflowY: 'auto',
                            marginTop: '5px'
                        }}
                    >
                        {options.map((option, idx) => {
                            const val = typeof option === 'object' ? option.value : option;
                            const lab = typeof option === 'object' ? option.label : option;
                            const isSelected = val === value;

                            return (
                                <motion.div
                                    key={idx}
                                    whileHover={{ backgroundColor: 'rgba(212, 175, 55, 0.1)', color: 'var(--color-accent-gold)' }}
                                    onClick={() => {
                                        onChange({ target: { value: val } });
                                        setIsOpen(false);
                                    }}
                                    style={{
                                        padding: '0.8rem 1.2rem',
                                        cursor: 'pointer',
                                        color: isSelected ? 'var(--color-accent-gold)' : 'var(--text-primary)',
                                        fontSize: '0.95rem',
                                        background: isSelected ? 'rgba(212, 175, 55, 0.05)' : 'transparent',
                                        borderLeft: isSelected ? '3px solid var(--color-accent-gold)' : '3px solid transparent'
                                    }}
                                >
                                    {lab}
                                </motion.div>
                            );
                        })}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
