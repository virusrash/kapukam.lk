import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

export default function Footer() {
    const { t } = useTranslation();
    const currentYear = new Date().getFullYear();

    const footerLinks = {
        company: [
            { label: t('footer.about'), path: '/about' },
            { label: t('footer.contact'), path: '/contact' },
            { label: t('footer.careers'), path: '/careers' },
        ],
        support: [
            { label: t('footer.help'), path: '/help' },
            { label: t('footer.safety'), path: '/safety' },
            { label: t('footer.faq'), path: '/faq' },
        ],
        legal: [
            { label: t('footer.privacy'), path: '/privacy' },
            { label: t('footer.terms'), path: '/terms' },
            { label: t('footer.cookies'), path: '/cookies' },
        ],
    };

    const socialLinks = [
        { icon: '📘', label: 'Facebook', url: '#' },
        { icon: '📸', label: 'Instagram', url: '#' },
        { icon: '🐦', label: 'Twitter', url: '#' },
        { icon: '📺', label: 'YouTube', url: '#' },
    ];

    return (
        <footer className="footer">
            <div className="container">
                <div className="footer-grid">
                    {/* Brand */}
                    <div>
                        <motion.div
                            className="navbar-logo"
                            style={{ marginBottom: '1rem', display: 'inline-flex' }}
                            whileHover={{ scale: 1.05 }}
                        >
                            <span>💕</span>
                            <span>Kapukam</span>
                        </motion.div>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                            {t('footer.description')}
                        </p>
                        <div className="footer-social">
                            {socialLinks.map((social, index) => (
                                <motion.a
                                    key={index}
                                    href={social.url}
                                    aria-label={social.label}
                                    whileHover={{ scale: 1.1, y: -3 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    {social.icon}
                                </motion.a>
                            ))}
                        </div>
                    </div>

                    {/* Company Links */}
                    <div>
                        <h4 className="footer-title">{t('footer.company')}</h4>
                        <ul className="footer-links">
                            {footerLinks.company.map((link, index) => (
                                <li key={index}>
                                    <Link to={link.path}>{link.label}</Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Support Links */}
                    <div>
                        <h4 className="footer-title">{t('footer.support')}</h4>
                        <ul className="footer-links">
                            {footerLinks.support.map((link, index) => (
                                <li key={index}>
                                    <Link to={link.path}>{link.label}</Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Legal Links */}
                    <div>
                        <h4 className="footer-title">{t('footer.legal')}</h4>
                        <ul className="footer-links">
                            {footerLinks.legal.map((link, index) => (
                                <li key={index}>
                                    <Link to={link.path}>{link.label}</Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Bottom */}
                <div className="footer-bottom">
                    <p>© {currentYear} Kapukam. {t('footer.rights')}</p>
                </div>
            </div>
        </footer>
    );
}
