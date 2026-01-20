import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../api';
import ChatWindow from './ChatWindow';

export default function MessagesDrawer({ isOpen, onClose }) {
    const [conversations, setConversations] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [selectedChat, setSelectedChat] = useState(null);

    useEffect(() => {
        if (isOpen) {
            fetchConversations();
        }
    }, [isOpen]);

    useEffect(() => {
        const handleOpenChat = (e) => {
            const { user } = e.detail;
            if (user) {
                // Check if conversation exists
                const existing = conversations.find(c => c.id === user.id);
                if (existing) {
                    setSelectedChat(existing);
                } else {
                    // Create temp chat object
                    setSelectedChat({
                        id: user.id,
                        name: user.name,
                        photo: user.photo,
                        unread_count: 0
                    });
                }
            }
        };

        window.addEventListener('open-chat-with', handleOpenChat);
        return () => window.removeEventListener('open-chat-with', handleOpenChat);
    }, [conversations]);

    const fetchConversations = async () => {
        setIsLoading(true);
        try {
            const res = await api.get('/chat/conversations');
            setConversations(res.data);
        } catch (err) {
            console.error("Failed to fetch conversations", err);
        } finally {
            setIsLoading(false);
        }
    };

    const formatTime = (timestamp) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));

        if (days === 0) {
            return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        } else if (days === 1) {
            return "Yesterday";
        } else if (days < 7) {
            return date.toLocaleDateString([], { weekday: 'short' });
        } else {
            return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
        }
    };

    return (
        <>
            <AnimatePresence>
                {isOpen && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={onClose}
                            style={{
                                position: 'fixed',
                                inset: 0,
                                background: 'rgba(5, 2, 10, 0.6)',
                                backdropFilter: 'blur(8px)',
                                zIndex: 10000
                            }}
                        />

                        {/* Drawer */}
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: "spring", damping: 30, stiffness: 300 }}
                            style={{
                                position: 'fixed',
                                top: 0,
                                right: 0,
                                bottom: 0,
                                width: '100%',
                                maxWidth: '400px',
                                background: 'rgba(26, 18, 37, 0.95)',
                                backdropFilter: 'blur(40px)',
                                borderLeft: '1px solid rgba(212, 175, 55, 0.2)',
                                boxShadow: '-20px 0 50px rgba(0,0,0,0.5)',
                                zIndex: 10001,
                                display: 'flex',
                                flexDirection: 'column'
                            }}
                        >
                            {/* Header */}
                            <div style={{
                                padding: '2rem',
                                borderBottom: '1px solid rgba(255,255,255,0.05)',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                            }}>
                                <div>
                                    <h2 style={{ fontSize: '1.5rem', fontWeight: '900', margin: 0, color: 'var(--color-accent-gold)' }}>MESSAGES</h2>
                                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>Recent conversations</p>
                                </div>
                                <motion.button
                                    whileHover={{ scale: 1.1, rotate: 90 }}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={onClose}
                                    style={{
                                        background: 'rgba(255,255,255,0.05)',
                                        border: 'none',
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: '12px',
                                        color: '#fff',
                                        cursor: 'pointer'
                                    }}
                                >
                                    ✕
                                </motion.button>
                            </div>

                            {/* Conversations List */}
                            <div style={{ flex: 1, overflowY: 'auto', padding: '1rem' }} className="premium-scroll">
                                {isLoading ? (
                                    <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-accent-gold)' }}>Loading...</div>
                                ) : conversations.length === 0 ? (
                                    <div style={{ textAlign: 'center', padding: '4rem 2rem', color: 'var(--text-secondary)' }}>
                                        <span style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }}>📭</span>
                                        <p>No messages yet.</p>
                                        <p style={{ fontSize: '0.8rem' }}>Start browsing profiles to find your match!</p>
                                    </div>
                                ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                        {conversations.map((conv) => (
                                            <motion.div
                                                key={conv.id}
                                                whileHover={{ x: 5, background: 'rgba(255,255,255,0.03)' }}
                                                onClick={() => setSelectedChat(conv)}
                                                style={{
                                                    padding: '1rem',
                                                    borderRadius: '20px',
                                                    cursor: 'pointer',
                                                    display: 'flex',
                                                    gap: '1rem',
                                                    alignItems: 'center',
                                                    transition: '0.3s',
                                                    border: '1px solid transparent'
                                                }}
                                            >
                                                <div style={{ position: 'relative' }}>
                                                    <img
                                                        src={conv.photo || "https://via.placeholder.com/50"}
                                                        alt={conv.name}
                                                        style={{ width: '55px', height: '55px', borderRadius: '16px', objectFit: 'cover', border: '2px solid rgba(212, 175, 55, 0.3)' }}
                                                    />
                                                </div>
                                                <div style={{ flex: 1, minWidth: 0 }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                                        <span style={{
                                                            fontWeight: conv.unread_count > 0 ? '900' : '600',
                                                            fontSize: '1rem',
                                                            color: conv.unread_count > 0 ? '#fff' : 'rgba(255,255,255,0.7)'
                                                        }}>{conv.name}</span>
                                                        <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{formatTime(conv.timestamp)}</span>
                                                    </div>
                                                    <p style={{
                                                        margin: 0,
                                                        fontSize: '0.85rem',
                                                        color: conv.unread_count > 0 ? 'var(--color-accent-gold)' : 'var(--text-secondary)',
                                                        whiteSpace: 'nowrap',
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        fontWeight: conv.unread_count > 0 ? '900' : '400'
                                                    }}>
                                                        {conv.last_message}
                                                    </p>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Selected Chat Popup */}
            <AnimatePresence>
                {selectedChat && (
                    <ChatWindow
                        receiverId={selectedChat.id}
                        receiverName={selectedChat.name}
                        receiverPhoto={selectedChat.photo}
                        onClose={() => setSelectedChat(null)}
                    />
                )}
            </AnimatePresence>
        </>
    );
}
