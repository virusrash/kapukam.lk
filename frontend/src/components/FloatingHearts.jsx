import { useMemo } from 'react';

export default function FloatingHearts() {
    const hearts = useMemo(() => {
        return Array.from({ length: 20 }, (_, i) => ({
            id: i,
            left: Math.random() * 100,
            delay: Math.random() * 15,
            duration: 15 + Math.random() * 10,
            size: 0.8 + Math.random() * 1.2,
            opacity: 0.1 + Math.random() * 0.2,
        }));
    }, []);

    const heartEmojis = ['💕', '💖', '💗', '💓', '✨', '💫'];

    return (
        <div className="floating-hearts">
            {hearts.map((heart) => (
                <span
                    key={heart.id}
                    className="heart"
                    style={{
                        left: `${heart.left}%`,
                        fontSize: `${heart.size}rem`,
                        opacity: heart.opacity,
                        animationDelay: `${heart.delay}s`,
                        animationDuration: `${heart.duration}s`,
                    }}
                >
                    {heartEmojis[heart.id % heartEmojis.length]}
                </span>
            ))}
        </div>
    );
}
