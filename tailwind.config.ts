import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      /* ── Phonics Color System ────────────────────────────────
       * Vowel colors are permanent & consistent across all
       * activities — research shows monochromatic cues improve
       * retention (PMC/NIH, 2024).
       * ────────────────────────────────────────────────────── */
      colors: {
        /* Vowel colors */
        'vowel-a': '#FF6B6B',    /* warm coral — short a */
        'vowel-e': '#4A9BD9',    /* sky blue — short e */
        'vowel-i': '#4CAF50',    /* leaf green — short i */
        'vowel-o': '#FF9800',    /* sunset orange — short o */
        'vowel-u': '#9C6ADE',    /* soft purple — short u */

        /* Consonant neutral */
        'consonant': '#78716C',  /* warm gray */

        /* Surface & Background */
        'surface': {
          cream: '#FFFBF5',      /* main app background */
          warm: '#FFF5EB',       /* card backgrounds */
          paper: '#FEF3E2',      /* craft paper texture */
          white: '#FFFFFF',
        },

        /* Text hierarchy */
        'ink': {
          dark: '#1C1917',       /* display / headers */
          DEFAULT: '#44403C',    /* body text */
          muted: '#78716C',      /* secondary text */
          light: '#A8A29E',      /* placeholder */
        },

        /* UI accent */
        'accent': {
          primary: '#FF6B6B',    /* main CTA */
          hover: '#FF5252',
          soft: '#FFE5E5',       /* accent background tint */
        },

        /* Feedback */
        'success': '#4CAF50',
        'warning': '#FFB74D',
        'info': '#4A9BD9',

        /* Star / mastery */
        'star': {
          empty: '#E7E5E4',
          fill: '#FFD700',
        },

        /* Unit theme colors */
        'unit': {
          1: '#FF6B6B',  /* Short A — coral */
          2: '#4A9BD9',  /* Short E — sky blue */
          3: '#4CAF50',  /* Short I — leaf green */
          4: '#FF9800',  /* Short O — sunset orange */
          5: '#9C6ADE',  /* Short U — soft purple */
          6: '#26A69A',  /* Consonant Blends — teal */
          7: '#FFB74D',  /* One-Vowel Words — warm gold */
          8: '#FF8A80',  /* Long A — bright coral */
          9: '#7C4DFF',  /* Long Vowels — rainbow base */
          10: '#FF6E40', /* Special Sounds — multicolor base */
        },
      },

      fontFamily: {
        display: ['Lexend', 'system-ui', 'sans-serif'],
        body: ['Lexend', 'system-ui', 'sans-serif'],
        dyslexic: ['OpenDyslexic', 'Lexend', 'system-ui', 'sans-serif'],
      },

      fontSize: {
        /* Custom phonics sizes */
        'phoneme-lg': ['96px', { lineHeight: '1.1', fontWeight: '700' }],
        'phoneme-md': ['64px', { lineHeight: '1.1', fontWeight: '700' }],
        'display-lg': ['36px', { lineHeight: '1.2', fontWeight: '700' }],
        'display-md': ['28px', { lineHeight: '1.3', fontWeight: '700' }],
        'body-lg': ['22px', { lineHeight: '1.6', fontWeight: '400' }],
        'body-md': ['18px', { lineHeight: '1.6', fontWeight: '400' }],
        'reading': ['24px', { lineHeight: '1.8', fontWeight: '400' }],
      },

      letterSpacing: {
        reading: '0.02em',
      },

      borderRadius: {
        'child': '16px',
        'card': '24px',
        'pill': '9999px',
      },

      boxShadow: {
        'tile': '0 4px 12px rgba(0,0,0,0.08)',
        'tile-hover': '0 8px 24px rgba(0,0,0,0.12)',
        'card': '0 8px 32px rgba(0,0,0,0.06)',
        'card-hover': '0 12px 40px rgba(0,0,0,0.10)',
        'glow-correct': '0 0 20px rgba(76, 175, 80, 0.4)',
        'glow-accent': '0 0 20px rgba(255, 107, 107, 0.3)',
      },

      animation: {
        'bounce-in': 'bounceIn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
        'pop': 'pop 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
        'wobble': 'wobble 0.6s ease-in-out',
        'shimmer': 'shimmer 2s infinite linear',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
        'star-fill': 'starFill 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
        'slide-up': 'slideUp 0.3s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'fade-in': 'fadeIn 0.3s ease-out',
        'confetti-fall': 'confettiFall 1.5s ease-out forwards',
        'sparkle': 'sparkle 0.8s ease-in-out',
      },

      keyframes: {
        bounceIn: {
          '0%': { transform: 'scale(0)', opacity: '0' },
          '60%': { transform: 'scale(1.1)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        pop: {
          '0%': { transform: 'scale(0.95)' },
          '50%': { transform: 'scale(1.05)' },
          '100%': { transform: 'scale(1)' },
        },
        wobble: {
          '0%, 100%': { transform: 'rotate(0deg)' },
          '25%': { transform: 'rotate(-3deg)' },
          '75%': { transform: 'rotate(3deg)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(255, 107, 107, 0.2)' },
          '50%': { boxShadow: '0 0 40px rgba(255, 107, 107, 0.5)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        starFill: {
          '0%': { transform: 'scale(0) rotate(-180deg)', opacity: '0' },
          '100%': { transform: 'scale(1) rotate(0deg)', opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        confettiFall: {
          '0%': { transform: 'translateY(-100%) rotate(0deg)', opacity: '1' },
          '100%': { transform: 'translateY(100vh) rotate(720deg)', opacity: '0' },
        },
        sparkle: {
          '0%, 100%': { transform: 'scale(0)', opacity: '0' },
          '50%': { transform: 'scale(1)', opacity: '1' },
        },
      },

      /* Spacing for generous whitespace */
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
        '30': '7.5rem',
      },
    },
  },
  plugins: [],
};

export default config;
