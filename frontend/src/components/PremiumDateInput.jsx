import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function PremiumDateInput({ label, value, onChange, required = false }) {
    // value is expected in YYYY-MM-DD format
    const [year, setYear] = useState('');
    const [month, setMonth] = useState('');
    const [day, setDay] = useState('');

    useEffect(() => {
        if (value) {
            const [y, m, d] = value.split('-');
            setYear(y || '');
            setMonth(m || '');
            setDay(d || '');
        }
    }, [value]);

    const handleUpdate = (y, m, d) => {
        if (y && m && d) {
            const formattedDate = `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
            onChange({ target: { name: 'dateOfBirth', value: formattedDate } });
        }
    };

    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 100 }, (_, i) => (currentYear - 18 - i).toString());
    const months = [
        { value: '1', label: 'January' }, { value: '2', label: 'February' }, { value: '3', label: 'March' },
        { value: '4', label: 'April' }, { value: '5', label: 'May' }, { value: '6', label: 'June' },
        { value: '7', label: 'July' }, { value: '8', label: 'August' }, { value: '9', label: 'September' },
        { value: '10', label: 'October' }, { value: '11', label: 'November' }, { value: '12', label: 'December' }
    ];

    const getDaysInMonth = (m, y) => {
        if (!m) return 31;
        return new Date(y || 2000, m, 0).getDate();
    };

    const daysCount = getDaysInMonth(month, year);
    const days = Array.from({ length: daysCount }, (_, i) => (i + 1).toString());

    return (
        <div className="form-group">
            {label && <label className="form-label">{label}</label>}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr 1fr', gap: '0.8rem' }}>
                {/* Day Select */}
                <DatePartSelect
                    placeholder="Day"
                    value={day}
                    options={days}
                    onChange={(val) => { setDay(val); handleUpdate(year, month, val); }}
                />

                {/* Month Select */}
                <DatePartSelect
                    placeholder="Month"
                    value={month}
                    options={months}
                    onChange={(val) => { setMonth(val); handleUpdate(year, val, day); }}
                />

                {/* Year Select */}
                <DatePartSelect
                    placeholder="Year"
                    value={year}
                    options={years}
                    onChange={(val) => { setYear(val); handleUpdate(val, month, day); }}
                />
            </div>
        </div>
    );
}

function DatePartSelect({ placeholder, value, options, onChange }) {
    const [isOpen, setIsOpen] = useState(false);

    const displayLabel = typeof options[0] === 'object'
        ? options.find(o => o.value === value)?.label || placeholder
        : value || placeholder;

    return (
        <div style={{ position: 'relative' }}>
            <motion.div
                whileHover={{ y: -2 }}
                onClick={() => setIsOpen(!isOpen)}
                style={{
                    padding: '0.8rem 1rem',
                    background: 'var(--glass-bg)',
                    border: '1px solid var(--glass-border)',
                    borderRadius: '16px',
                    color: value ? 'var(--text-primary)' : 'var(--text-muted)',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    textAlign: 'center',
                    backdropFilter: 'blur(10px)',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    gap: '0.5rem'
                }}
            >
                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{displayLabel}</span>
            </motion.div>

            <AnimatePresence>
                {isOpen && (
                    <>
                        <div
                            style={{ position: 'fixed', inset: 0, zIndex: 998 }}
                            onClick={() => setIsOpen(false)}
                        />
                        <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 5, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            style={{
                                position: 'absolute',
                                top: '100%',
                                left: 0,
                                right: 0,
                                zIndex: 999,
                                background: 'rgba(26, 18, 37, 0.98)',
                                border: '1px solid rgba(212, 175, 55, 0.2)',
                                borderRadius: '16px',
                                boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
                                maxHeight: '200px',
                                overflowY: 'auto',
                                padding: '0.5rem'
                            }}
                            className="premium-scroll"
                        >
                            {options.map((opt, i) => {
                                const val = typeof opt === 'object' ? opt.value : opt;
                                const lab = typeof opt === 'object' ? opt.label : opt;
                                return (
                                    <div
                                        key={i}
                                        onClick={() => { onChange(val); setIsOpen(false); }}
                                        style={{
                                            padding: '0.6rem',
                                            cursor: 'pointer',
                                            borderRadius: '8px',
                                            textAlign: 'center',
                                            color: value === val ? 'var(--color-accent-gold)' : '#fff',
                                            background: value === val ? 'rgba(212, 175, 55, 0.1)' : 'transparent',
                                            fontSize: '0.85rem',
                                            transition: 'all 0.2s'
                                        }}
                                        onMouseEnter={(e) => e.target.style.background = 'rgba(255,255,255,0.05)'}
                                        onMouseLeave={(e) => e.target.style.background = value === val ? 'rgba(212, 175, 55, 0.1)' : 'transparent'}
                                    >
                                        {lab}
                                    </div>
                                );
                            })}
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}
