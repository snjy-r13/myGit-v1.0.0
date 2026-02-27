/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './index.html',
        './src/renderer/**/*.{js,ts,jsx,tsx}',
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                'neu-bg': 'var(--bg-primary)',
                'neu-card': 'var(--bg-card)',
                'neu-yellow': 'var(--accent-yellow)',
                'neu-green': 'var(--accent-green)',
                'neu-pink': 'var(--accent-pink)',
                'neu-blue': 'var(--accent-blue)',
                'neu-border': 'var(--border)',
                'neu-text': 'var(--text-primary)',
            },
            fontFamily: {
                heading: ['"Archivo Black"', 'sans-serif'],
                mono: ['"Space Mono"', 'monospace'],
                body: ['"Syne"', 'sans-serif'],
            },
            boxShadow: {
                'neu': '4px 4px 0px #000000',
                'neu-lg': '6px 6px 0px #000000',
                'neu-sm': '2px 2px 0px #000000',
                'neu-none': '0px 0px 0px #000000',
            },
            borderWidth: {
                '3': '3px',
            },
            animation: {
                'stripe': 'stripe 1s linear infinite',
                'slide-in-right': 'slideInRight 0.3s ease-out',
                'slide-in-up': 'slideInUp 0.3s ease-out',
                'scale-in': 'scaleIn 0.2s ease-out',
                'shake': 'shake 0.5s ease-in-out',
                'flash-green': 'flashGreen 0.5s ease-out',
            },
            keyframes: {
                stripe: {
                    '0%': { backgroundPosition: '0 0' },
                    '100%': { backgroundPosition: '40px 40px' },
                },
                slideInRight: {
                    '0%': { transform: 'translateX(20px)', opacity: '0' },
                    '100%': { transform: 'translateX(0)', opacity: '1' },
                },
                slideInUp: {
                    '0%': { transform: 'translateY(20px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                },
                scaleIn: {
                    '0%': { transform: 'scale(0.95)', opacity: '0' },
                    '100%': { transform: 'scale(1)', opacity: '1' },
                },
                shake: {
                    '0%, 100%': { transform: 'translateX(0)' },
                    '25%': { transform: 'translateX(-4px)' },
                    '50%': { transform: 'translateX(4px)' },
                    '75%': { transform: 'translateX(-4px)' },
                },
                flashGreen: {
                    '0%': { backgroundColor: 'var(--accent-green)' },
                    '100%': { backgroundColor: 'transparent' },
                },
            },
        },
    },
    plugins: [],
};
