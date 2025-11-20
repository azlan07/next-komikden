module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        'purple-midnight': {
          50: '#faf8ff',
          100: '#f4f1fe',
          200: '#ebe5fd',
          300: '#ddd1fb',
          400: '#c4b0f7',
          500: '#a78bf2',
          600: '#8b5ee8',
          700: '#7c3aed',
          800: '#6b2dc5',
          900: '#552490',
          950: '#2e0d5c',
        },
        'dark-purple': {
          50: '#faf7ff',
          100: '#f3edff',
          200: '#e8ddff',
          300: '#d6bfff',
          400: '#bb93ff',
          500: '#a264ff',
          600: '#8b3cff',
          700: '#7c2eff',
          800: '#6821d8',
          900: '#5817b3',
          950: '#1a0a2e',
        },
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(50px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        'bounce-slow': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'glow': {
          '0%, 100%': { boxShadow: '0 0 20px rgba(139, 60, 255, 0.5)' },
          '50%': { boxShadow: '0 0 30px rgba(139, 60, 255, 0.8)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.8s ease-out',
        'fade-in-up': 'fade-in-up 1s ease-out',
        'float': 'float 6s ease-in-out infinite',
        'bounce-slow': 'bounce-slow 2s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite',
      },
      backgroundImage: {
        'dark-purple-gradient': 'linear-gradient(135deg, #1a0a2e 0%, #2e0d5c 35%, #6821d8 100%)',
        'purple-glow': 'radial-gradient(circle at center, rgba(139, 60, 255, 0.3) 0%, transparent 50%)',
      },
    },
  },
  plugins: [
    require('daisyui'),
  ],
  daisyui: {
    themes: [
      {
        "dark-purple": {
          "primary": "#8b3cff",
          "primary-focus": "#7c2eff",
          "primary-content": "#ffffff",
          "secondary": "#6b2dc5",
          "secondary-focus": "#552490",
          "secondary-content": "#ffffff",
          "accent": "#a264ff",
          "accent-focus": "#bb93ff",
          "accent-content": "#ffffff",
          "neutral": "#2e0d5c",
          "neutral-focus": "#1a0a2e",
          "neutral-content": "#ffffff",
          "base-100": "#1a0a2e",
          "base-200": "#2e0d5c",
          "base-300": "#552490",
          "base-content": "#ffffff",
          "info": "#bb93ff",
          "success": "#10b981",
          "warning": "#f59e0b",
          "error": "#ef4444",
        },
      },
    ],
    darkTheme: "dark-purple",
    base: true,
    styled: true,
    utils: true,
  },
}