import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../api';

export default function ChatWindow({ receiverId, receiverName, receiverPhoto, onClose }) {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [ws, setWs] = useState(null);
    const messagesEndRef = useRef(null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [connectionStatus, setConnectionStatus] = useState("Connecting...");

    // Refs to track connection state
    const activeWs = useRef(null);
    const reconnectTimeout = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        loadHistory();
        connectWebSocket();

        // Cleanup on unmount
        return () => {
            if (activeWs.current) {
                console.log("Cleaning up WebSocket");
                activeWs.current.close();
            }
            if (reconnectTimeout.current) {
                clearTimeout(reconnectTimeout.current);
            }
        };
    }, [receiverId]);

    const connectWebSocket = () => {
        const token = localStorage.getItem('token');
        if (!token) {
            setConnectionStatus("AuthError");
            return;
        }

        // Avoid double connection
        if (activeWs.current && (activeWs.current.readyState === WebSocket.OPEN || activeWs.current.readyState === WebSocket.CONNECTING)) {
            return;
        }

        setConnectionStatus("Connecting...");

        const wsUrl = `ws://localhost:8000/api/chat/ws/${token}`;
        const socket = new WebSocket(wsUrl);

        socket.onopen = () => {
            console.log("Connected to Chat WS");
            setConnectionStatus("Connected");
            activeWs.current = socket;
            setWs(socket);
            if (reconnectTimeout.current) clearTimeout(reconnectTimeout.current);
        };

        socket.onmessage = (event) => {
            const msg = JSON.parse(event.data);
            console.log("WS MESSAGE RECEIVED:", msg);

            // Handle Errors
            if (msg.type === "error") {
                alert(msg.message); // Simple alert for now, could be a toast
                if (msg.code === "LIMIT_EXCEEDED") {
                    // Optional: Navigate to pricing or show upgrade modal
                    if (window.confirm("Would you like to upgrade now?")) {
                        window.location.href = "/pricing";
                    }
                }
                return;
            }

            setMessages(prev => {
                if (prev.some(m => m.id === msg.id)) return prev;
                return [...prev, msg];
            });
        };

        socket.onclose = (e) => {
            console.log("Disconnected from Chat WS", e);

            // 1008 = Policy Violation (used for Auth failure)
            if (e.code === 1008) {
                setConnectionStatus("AuthError");
                activeWs.current = null;
                setWs(null);
                return; // Stop retry
            }

            console.log("Retrying in 3s...");
            // SHOW ERROR CODE IN UI
            setConnectionStatus(`Reconnecting... (Code: ${e.code})`);
            activeWs.current = null;
            setWs(null);

            if (reconnectTimeout.current) clearTimeout(reconnectTimeout.current);
            reconnectTimeout.current = setTimeout(() => {
                console.log("Attempting reconnect...");
                connectWebSocket();
            }, 3000);
        };

        socket.onerror = (err) => {
            console.error("WS Error", err);
            // Don't close here, socket.onclose will fire anyway
        };
    };

    const formatMessageTime = (ts) => {
        if (!ts) return "";
        const d = new Date(ts);
        if (isNaN(d.getTime())) {
            // Try parsing if it's a DB string without T
            const d2 = new Date(ts.replace(" ", "T"));
            if (isNaN(d2.getTime())) return "";
            return d2.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        }
        return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const loadHistory = () => {
        api.get(`/chat/history/${receiverId}`)
            .then(res => {
                console.log("HISTORY LOADED:", res.data);
                setMessages(res.data);
            })
            .catch(err => console.error(err));
    };

    const handleSend = () => {
        if (!input.trim()) return;

        if (!activeWs.current || activeWs.current.readyState !== WebSocket.OPEN) {
            setConnectionStatus("Reconnecting...");
            connectWebSocket();
            alert("Connection lost. Reconnecting... Please try again in a moment.");
            return;
        }

        const payload = { to: receiverId, content: input };
        activeWs.current.send(JSON.stringify(payload));
        setInput("");
    };

    const handleClearChat = async () => {
        if (window.confirm("Are you sure you want to clear this chat history?")) {
            try {
                await api.delete(`/chat/history/${receiverId}`);
                setMessages([]);
                setIsMenuOpen(false);
            } catch (err) {
                console.error("Failed to clear chat", err);
            }
        }
    };

    if (connectionStatus === "AuthError") {
        return (
            <div style={{ position: 'fixed', bottom: 20, right: 20, zIndex: 1000, background: '#fff', padding: '1rem', borderRadius: '8px', boxShadow: '0 4px 10px rgba(0,0,0,0.2)' }}>
                Please <a href="/login" style={{ color: 'blue' }}>login</a> to chat.
                <button onClick={onClose} style={{ marginLeft: '10px' }}>x</button>
            </div>
        );
    }

    return (
        <>
            {/* Backdrop with rich blur */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(5, 2, 10, 0.8)',
                    backdropFilter: 'blur(12px)',
                    zIndex: 99998
                }}
            />

            {/* Premium Chat Modal */}
            <div style={{
                position: 'fixed',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 99999,
                padding: '1rem',
                pointerEvents: 'none'
            }}>
                <motion.div
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    transition={{ type: "spring", stiffness: 300, damping: 25 }}
                    style={{
                        width: '100%',
                        maxWidth: '500px',
                        height: '80vh',
                        maxHeight: '700px',
                        display: 'flex',
                        flexDirection: 'column',
                        background: 'rgba(26, 18, 37, 0.98)',
                        backdropFilter: 'blur(30px)',
                        borderRadius: '32px',
                        border: '1px solid rgba(212, 175, 55, 0.2)',
                        boxShadow: '0 25px 80px rgba(0,0,0,0.8), 0 0 40px rgba(157, 78, 221, 0.1)',
                        overflow: 'hidden',
                        pointerEvents: 'auto',
                        position: 'relative'
                    }}
                >
                    {/* Header: High-End Look */}
                    <div style={{
                        padding: '1.8rem 2rem',
                        background: 'linear-gradient(to bottom, rgba(255,255,255,0.03), transparent)',
                        borderBottom: '1px solid rgba(255,255,255,0.05)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
                            <div style={{ position: 'relative' }}>
                                <motion.div
                                    whileHover={{ scale: 1.1 }}
                                    style={{ width: '60px', height: '60px', borderRadius: '20px', overflow: 'hidden', border: '2px solid var(--color-accent-gold)' }}
                                >
                                    <img
                                        src={receiverPhoto || "https://via.placeholder.com/60"}
                                        alt={receiverName}
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                </motion.div>
                                <motion.div
                                    animate={{ scale: [1, 1.2, 1] }}
                                    transition={{ duration: 2, repeat: Infinity }}
                                    style={{
                                        position: 'absolute', bottom: -5, right: -5,
                                        width: 16, height: 16,
                                        background: connectionStatus === 'Connected' ? '#4caf50' : '#ff3b30',
                                        borderRadius: '50%',
                                        border: '3px solid #1a1225',
                                        boxShadow: connectionStatus === 'Connected' ? '0 0 10px #4caf50' : 'none'
                                    }}
                                />
                            </div>
                            <div>
                                <h3 style={{ fontSize: '1.3rem', fontWeight: '800', margin: 0, color: '#fff', letterSpacing: '0.5px' }}>{receiverName}</h3>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                    <span style={{ fontSize: '0.8rem', color: connectionStatus === 'Connected' ? '#4caf50' : '#aaa', fontWeight: '600' }}>
                                        {connectionStatus === 'Connected' ? 'Online' : connectionStatus}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '0.8rem' }}>
                            <motion.button
                                whileHover={{ scale: 1.1, background: 'rgba(255,255,255,0.05)' }}
                                whileTap={{ scale: 0.9 }}
                                onClick={handleClearChat}
                                style={{
                                    background: 'none', border: 'none', cursor: 'pointer',
                                    width: '40px', height: '40px', borderRadius: '12px',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ff3b30'
                                }}
                            >
                                <span style={{ fontSize: '1.2rem' }}>🗑️</span>
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.1, rotate: 90 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={onClose}
                                style={{
                                    background: 'rgba(255,255,255,0.05)', border: 'none', cursor: 'pointer',
                                    width: '40px', height: '40px', borderRadius: '12px',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff'
                                }}
                            >
                                <span style={{ fontSize: '1.2rem' }}>✕</span>
                            </motion.button>
                        </div>
                    </div>

                    {/* Messages Area - Styled for deep depth */}
                    <div style={{
                        flex: 1,
                        padding: '2rem',
                        overflowY: 'auto',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '1.5rem',
                        background: 'radial-gradient(circle at center, rgba(157, 78, 221, 0.05) 0%, transparent 80%)'
                    }} className="premium-scroll">
                        <AnimatePresence initial={false}>
                            {messages.length === 0 && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    style={{ textAlign: 'center', color: '#666', marginTop: 'auto', marginBottom: 'auto' }}
                                >
                                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>💬</div>
                                    <p style={{ fontSize: '1.1rem', fontWeight: '500' }}>Start your conversation with {receiverName}</p>
                                    <p style={{ fontSize: '0.9rem', opacity: 0.7 }}>Perfect matches begin with a simple hello!</p>
                                </motion.div>
                            )}

                            {messages.map((msg, i) => {
                                const isMe = msg.sender_id !== parseInt(receiverId);
                                return (
                                    <motion.div
                                        key={msg.id || i}
                                        layout
                                        initial={{ opacity: 0, x: isMe ? 50 : -50, scale: 0.8 }}
                                        animate={{ opacity: 1, x: 0, scale: 1 }}
                                        style={{
                                            alignSelf: isMe ? 'flex-end' : 'flex-start',
                                            maxWidth: '85%',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: isMe ? 'flex-end' : 'flex-start',
                                            position: 'relative'
                                        }}
                                    >
                                        <div style={{
                                            background: isMe ? 'linear-gradient(135deg, #6610f2, #9d4edd)' : 'rgba(255,255,255,0.05)',
                                            color: '#fff',
                                            padding: '1rem 1.4rem',
                                            borderRadius: isMe ? '24px 24px 4px 24px' : '24px 24px 24px 4px',
                                            boxShadow: isMe ? '0 8px 25px rgba(102, 16, 242, 0.3)' : '0 8px 25px rgba(0,0,0,0.2)',
                                            border: isMe ? 'none' : '1px solid rgba(255,255,255,0.1)',
                                            fontSize: '1rem',
                                            lineHeight: '1.6',
                                            fontWeight: isMe ? '600' : '400'
                                        }}>
                                            {msg.content}
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' }}>
                                            <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', fontWeight: '600', letterSpacing: '0.5px' }}>
                                                {formatMessageTime(msg.timestamp)}
                                            </span>
                                            {isMe && (
                                                <span style={{
                                                    fontSize: '0.75rem',
                                                    color: msg.is_read ? '#4caf50' : 'rgba(255,255,255,0.3)',
                                                    display: 'flex',
                                                    alignItems: 'center'
                                                }}>
                                                    {msg.is_read ? '✓✓ Seen' : '✓ Sent'}
                                                </span>
                                            )}
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area - Floating Premium Look */}
                    <div style={{
                        padding: '1.5rem 2rem 2.5rem',
                        background: 'linear-gradient(to top, rgba(0,0,0,0.3), transparent)',
                        position: 'relative'
                    }}>
                        <div style={{
                            display: 'flex',
                            gap: '1rem',
                            background: 'rgba(255,255,255,0.03)',
                            padding: '0.6rem',
                            borderRadius: '24px',
                            border: '1px solid rgba(255,255,255,0.1)',
                            alignItems: 'center',
                            boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
                        }}>
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                                placeholder="Write something beautiful..."
                                disabled={connectionStatus !== "Connected"}
                                style={{
                                    flex: 1,
                                    background: 'transparent',
                                    border: 'none',
                                    padding: '0.8rem 1.2rem',
                                    color: '#fff',
                                    outline: 'none',
                                    fontSize: '1rem',
                                    fontWeight: '500'
                                }}
                            />
                            <motion.button
                                whileHover={{ scale: 1.05, boxShadow: '0 0 20px rgba(212, 175, 55, 0.4)' }}
                                whileTap={{ scale: 0.95 }}
                                onClick={handleSend}
                                disabled={connectionStatus !== "Connected"}
                                style={{
                                    background: 'linear-gradient(135deg, #d4af37, #f6e27a)',
                                    border: 'none',
                                    width: '50px',
                                    height: '50px',
                                    borderRadius: '18px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#000',
                                    fontSize: '1.2rem',
                                    transition: 'all 0.3s ease'
                                }}
                            >
                                🚀
                            </motion.button>
                        </div>
                    </div>
                </motion.div>
            </div>
        </>
    );
}
