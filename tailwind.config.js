/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1E3A8A', // Navy Blue - Authority
          light: '#2563EB',
          dark: '#1E3A8A',
          foreground: '#FFFFFF',
        },
        secondary: {
          DEFAULT: '#1E40AF',
          foreground: '#FFFFFF',
        },
        cta: {
          DEFAULT: '#B45309', // Amber/Gold - Trust
          hover: '#92400E',
          foreground: '#FFFFFF',
        },
        background: '#F8FAFC', // Slate 50
        surface: '#FFFFFF',
        text: {
          primary: '#0F172A', // Slate 900
          secondary: '#475569', // Slate 600
          muted: '#94A3B8', // Slate 400
        },
        border: '#E2E8F0', // Slate 200
        success: '#059669',
        warning: '#D97706',
        error: '#DC2626',
      },
      fontFamily: {
        sans: ['Open Sans', 'sans-serif'],
        heading: ['Poppins', 'sans-serif'],
      },
      boxShadow: {
        'sm': '0 1px 2px rgba(0,0,0,0.05)',
        'md': '0 4px 6px rgba(0,0,0,0.1)',
        'lg': '0 10px 15px rgba(0,0,0,0.1)',
        'xl': '0 20px 25px rgba(0,0,0,0.15)',
        'glass': '0 4px 30px rgba(0, 0, 0, 0.1)',
      },
      borderRadius: {
        'xl': '12px',
        '2xl': '16px',
      },
      transitionDuration: {
        '200': '200ms',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        }
      },
      animation: {
        fadeIn: 'fadeIn 0.2s ease-in-out',
      }
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
