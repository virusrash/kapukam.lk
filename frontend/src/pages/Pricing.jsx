import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import FloatingHearts from '../components/FloatingHearts';
import { api } from '../api';

export default function Pricing() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [plans, setPlans] = useState([]);
    const [currentPlan, setCurrentPlan] = useState(null);
    const [userDetails, setUserDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [upgrading, setUpgrading] = useState(null);

    // PayHere Configuration (Placeholder credentials)
    const MERCHANT_ID = "1211149"; // Sandbox Merchant ID
    const PAYHERE_URL = "https://sandbox.payhere.lk/pay/checkout";
    const RETURN_URL = "http://localhost:5173/browse"; // Ideally should be a success page that triggers upgrade
    const CANCEL_URL = "http://localhost:5173/pricing";
    const NOTIFY_URL = "http://localhost:8000/api/subscription/notify"; // Backend webhook (placeholder)

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            // 1. Fetch Plans (Public)
            const plansRes = await api.get('/subscription/plans');
            setPlans(plansRes.data);

            // 2. Fetch User Details (Protected) - Only if logged in
            // We attempt it, if it fails (401), we just assume guest.
            try {
                const [currentRes, userRes] = await Promise.all([
                    api.get('/subscription/current'),
                    api.get('/profiles/me')
                ]);
                setCurrentPlan(currentRes.data.plan_type);
                setUserDetails(userRes.data);
            } catch (err) {
                // User not logged in, ignore error
                console.log("Guest user visiting pricing page");
            }

        } catch (error) {
            console.error('Failed to fetch data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFreeUpgrade = async () => {
        if (!userDetails) {
            navigate(`/register?plan=free`);
            return;
        }
        setUpgrading('free');
        try {
            await api.post('/subscription/upgrade', { plan_type: 'free' });
            setCurrentPlan('free');
            navigate('/browse');
        } catch (error) {
            console.error('Free upgrade failed:', error);
            alert("Failed to activate Free plan");
        } finally {
            setUpgrading(null);
        }
    };

    const handlePayHerePayment = (plan) => {
        if (!userDetails) {
            // Redirect to register with selected plan
            navigate(`/register?plan=${plan.name}`);
            return;
        }

        // Construct PayHere Form Data
        const paymentData = {
            merchant_id: MERCHANT_ID,
            return_url: RETURN_URL,
            cancel_url: CANCEL_URL,
            notify_url: NOTIFY_URL,
            order_id: `ORDER_${Date.now()}`,
            items: `${plan.display_name} Plan Subscription`,
            currency: "LKR",
            amount: plan.price,
            first_name: userDetails.user.full_name.split(' ')[0],
            last_name: userDetails.user.full_name.split(' ').slice(1).join(' ') || 'User',
            email: userDetails.user.email,
            phone: userDetails.user.phone || "0770000000",
            address: userDetails.city || "Colombo",
            city: userDetails.city || "Colombo",
            country: "Sri Lanka",
            // Custom params to pass back to return_url if needed (PayHere supports custom_1, custom_2)
            custom_1: plan.name
        };

        // Create a hidden form and submit it
        const form = document.createElement("form");
        form.setAttribute("method", "POST");
        form.setAttribute("action", PAYHERE_URL);

        for (const key in paymentData) {
            const hiddenField = document.createElement("input");
            hiddenField.setAttribute("type", "hidden");
            hiddenField.setAttribute("name", key);
            hiddenField.setAttribute("value", paymentData[key]);
            form.appendChild(hiddenField);
        }

        document.body.appendChild(form);
        form.submit();
    };

    const planIcons = {
        free: '🎁',
        basic: '⭐',
        standard: '💎',
        premium: '👑'
    };

    const planColors = {
        free: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        basic: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        standard: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
        premium: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)'
    };

    if (loading) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f0c29' }}>
                <motion.div
                    animate={{ rotate: 360, scale: [1, 1.2, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    style={{ fontSize: '4rem' }}
                >
                    💎
                </motion.div>
            </div>
        );
    }

    return (
        <div style={{
            minHeight: '100vh',
            background: '#0f0c29',
            backgroundImage: 'radial-gradient(circle at 50% 0%, #240b36 0%, #0f0c29 70%)',
            padding: '6rem 2rem',
            fontFamily: "'Inter', sans-serif",
            color: '#fff',
            overflowX: 'hidden'
        }}>
            <FloatingHearts />

            {/* Background Glows */}
            <div style={{ position: 'absolute', top: -200, left: -200, width: 600, height: 600, background: '#764ba2', filter: 'blur(150px)', opacity: 0.2, borderRadius: '50%' }} />
            <div style={{ position: 'absolute', bottom: -200, right: -200, width: 600, height: 600, background: '#fa709a', filter: 'blur(150px)', opacity: 0.2, borderRadius: '50%' }} />

            <div style={{ maxWidth: '1200px', margin: '0 auto', position: 'relative', zIndex: 10 }}>
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{ textAlign: 'center', marginBottom: '5rem' }}
                >
                    <span style={{
                        background: 'rgba(255,255,255,0.1)',
                        padding: '0.5rem 1rem',
                        borderRadius: '20px',
                        fontSize: '0.8rem',
                        fontWeight: '600',
                        letterSpacing: '1px',
                        textTransform: 'uppercase',
                        color: '#d4af37'
                    }}>
                        Premium Membership
                    </span>
                    <h1 style={{
                        fontSize: '3.5rem',
                        fontWeight: '800',
                        margin: '1rem 0',
                        background: 'linear-gradient(to right, #fff, #b8c6db)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent'
                    }}>
                        Choose Your Perfect Plan
                    </h1>
                    <p style={{ color: '#8e9eab', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' }}>
                        Unlock exclusive features to find your soulmate faster. Upgrade anytime as your needs grow.
                    </p>
                </motion.div>

                {/* Plans Grid */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: '2.5rem',
                    alignItems: 'start'
                }}>
                    {plans.map((plan, index) => {
                        const isCurrent = currentPlan === plan.name;
                        const isPopular = plan.name === 'standard';
                        const isFree = plan.name === 'free';

                        return (
                            <motion.div
                                key={plan.name}
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                whileHover={{ y: -10 }}
                                style={{
                                    background: 'rgba(255, 255, 255, 0.03)',
                                    backdropFilter: 'blur(20px)',
                                    borderRadius: '30px',
                                    border: isCurrent ? '2px solid #2ecc71' : (isPopular ? '2px solid #d4af37' : '1px solid rgba(255,255,255,0.05)'),
                                    padding: '2.5rem',
                                    position: 'relative',
                                    boxShadow: isPopular ? '0 25px 50px -12px rgba(212, 175, 55, 0.25)' : '0 25px 50px -12px rgba(0,0,0,0.5)'
                                }}
                            >
                                {isPopular && (
                                    <div style={{
                                        position: 'absolute',
                                        top: -15,
                                        left: '50%',
                                        transform: 'translateX(-50%)',
                                        background: 'linear-gradient(90deg, #d4af37, #f6e27a)',
                                        padding: '0.5rem 1.5rem',
                                        borderRadius: '20px',
                                        color: '#000',
                                        fontWeight: '800',
                                        fontSize: '0.75rem',
                                        letterSpacing: '1px',
                                        boxShadow: '0 10px 20px rgba(0,0,0,0.2)'
                                    }}>
                                        MOST POPULAR
                                    </div>
                                )}

                                <div style={{ fontSize: '3rem', marginBottom: '1.5rem' }}>{planIcons[plan.name]}</div>

                                <h3 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.5rem' }}>
                                    {plan.display_name}
                                </h3>

                                <div style={{ display: 'flex', alignItems: 'baseline', gap: '5px', marginBottom: '2rem' }}>
                                    <span style={{ fontSize: '2.5rem', fontWeight: '800', color: '#fff' }}>
                                        {plan.price === 0 ? 'Free' : `LKR ${plan.price}`}
                                    </span>
                                    {plan.price > 0 && <span style={{ color: '#8e9eab' }}>/mo</span>}
                                </div>

                                <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 2.5rem 0', color: '#b8c6db' }}>
                                    {plan.features.map((feature, i) => (
                                        <li key={i} style={{ display: 'flex', gap: '10px', marginBottom: '1rem', alignItems: 'center', fontSize: '0.95rem' }}>
                                            <span style={{ color: '#2ecc71', fontSize: '1.2rem' }}>✓</span>
                                            {feature}
                                        </li>
                                    ))}
                                </ul>

                                <motion.button
                                    whileHover={!isCurrent ? { scale: 1.05 } : {}}
                                    whileTap={!isCurrent ? { scale: 0.95 } : {}}
                                    onClick={() => {
                                        if (isCurrent) return;
                                        if (isFree) handleFreeUpgrade();
                                        else handlePayHerePayment(plan);
                                    }}
                                    disabled={isCurrent}
                                    style={{
                                        width: '100%',
                                        padding: '1rem',
                                        borderRadius: '15px',
                                        border: 'none',
                                        fontWeight: '700',
                                        fontSize: '1rem',
                                        cursor: isCurrent ? 'default' : 'pointer',
                                        background: isCurrent
                                            ? 'rgba(46, 204, 113, 0.2)'
                                            : (isFree ? 'rgba(255,255,255,0.1)' : planColors[plan.name]),
                                        color: isCurrent ? '#2ecc71' : '#fff',
                                        border: isCurrent ? '1px solid #2ecc71' : 'none'
                                    }}
                                >
                                    {isCurrent ? 'Current Plan' : (isFree ? 'Select Free Plan' : 'Select Plan')}
                                </motion.button>
                            </motion.div>
                        );
                    })}
                </div>

                <div style={{ textAlign: 'center', marginTop: '4rem', color: '#6b7280', fontSize: '0.9rem' }}>
                    Secure payments powered by <strong>PayHere</strong>.
                    <br />By subscribing, you agree to our Terms of Service.
                </div>
            </div>
        </div>
    );
}
