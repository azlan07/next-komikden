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
        brutal: {
          bg: '#ffffff',
          dark: '#000000',
          lime: '#CCFF00',
          pink: '#FF00FF',
          cyan: '#00FFFF',
          orange: '#FF5500',
          gray: '#E0E0E0'
        }
      },
      boxShadow: {
        'brutal': '4px 4px 0px 0px rgba(0,0,0,1)',
        'brutal-lg': '8px 8px 0px 0px rgba(0,0,0,1)',
        'brutal-sm': '2px 2px 0px 0px rgba(0,0,0,1)',
        'brutal-white': '4px 4px 0px 0px rgba(255,255,255,1)',
        'brutal-pink': '4px 4px 0px 0px #FF00FF',
        'brutal-lime': '4px 4px 0px 0px #CCFF00',
        'brutal-cyan': '4px 4px 0px 0px #00FFFF',
      },
      borderWidth: {
        '3': '3px',
        '4': '4px',
        '8': '8px',
      },
      fontFamily: {
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', '"Liberation Mono"', '"Courier New"', 'monospace'],
        sans: ['"Inter"', 'sans-serif'],
      }
    },
  },
  plugins: [
    require('daisyui'),
  ],
  daisyui: {
    themes: [
      {
        "brutalism": {
          "primary": "#FF00FF", // pink
          "primary-content": "#000000",
          "secondary": "#CCFF00", // lime
          "secondary-content": "#000000",
          "accent": "#00FFFF", // cyan
          "accent-content": "#000000",
          "neutral": "#000000",
          "neutral-focus": "#333333",
          "neutral-content": "#ffffff",
          "base-100": "#ffffff",
          "base-200": "#E0E0E0",
          "base-300": "#CCCCCC",
          "base-content": "#000000",
          "info": "#00FFFF",
          "success": "#CCFF00",
          "warning": "#FF5500",
          "error": "#FF0000",
        },
      },
      {
        "brutalism-dark": {
          "primary": "#CCFF00", // lime
          "primary-content": "#000000",
          "secondary": "#FF00FF", // pink
          "secondary-content": "#ffffff",
          "accent": "#00FFFF", // cyan
          "accent-content": "#000000",
          "neutral": "#ffffff",
          "neutral-focus": "#cccccc",
          "neutral-content": "#000000",
          "base-100": "#000000",
          "base-200": "#111111",
          "base-300": "#222222",
          "base-content": "#ffffff",
          "info": "#00FFFF",
          "success": "#CCFF00",
          "warning": "#FF5500",
          "error": "#FF0000",
        }
      }
    ],
    darkTheme: "brutalism-dark",
    base: true,
    styled: true,
    utils: true,
  },
}