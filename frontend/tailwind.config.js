/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#FDF4F7',
          100: '#F9EDEF',  // Pale Blush
          200: '#F2D2DD',
          300: '#E5A6BC',
          400: '#D85A83',  // Elegant Rose Pink
          500: '#A71950',  // Deep Burgundy / Wine (Primary)
          600: '#8E1544',
          700: '#78163B',  // Brand Deep Wine
          800: '#5B102D',
          900: '#420B20',
        },
        coral: {
          50: '#FDF3F5',
          100: '#F9E6EB',
          200: '#F3C6D2',
          300: '#E89AB0',
          400: '#DF7594',
          500: '#D85A83',  // Rose Pink Accent
          600: '#BD426B',
          700: '#9A2E54',
          800: '#7C2343',
          900: '#5E1A33',
        },
        warm: {
          50: '#FBF8F3',
          100: '#F5EDE0',
          200: '#EBD9BF',
          300: '#DEC098',
          400: '#D1AC7A',
          500: '#C8A77B',  // Muted Champagne
          600: '#AD8A5C',
          700: '#8A6B43',
          800: '#6B5233',
          900: '#523E26',
        },
        champagne: {
          50: '#FBF8F3',
          100: '#F5EFE6',
          200: '#E9DCCB',
          400: '#D3BA95',
          500: '#C8A77B',
          600: '#A9875B',
        },
        surface: {
          bg: '#FCF9F6',     // Warm Ivory / Soft Cream
          card: '#FFFFFF',   // Pure White
          border: '#EDE3E2', // Subtle Warm Beige
          muted: '#F6F0EE',  // Soft Blush-Ivory Tint
          blush: '#F9EDEF',  // Pale Blush
        },
        slateText: {
          main: '#292326',   // Rich Charcoal
          muted: '#81757A',  // Muted Warm Grey
          sub: '#A3979C',
        },
        emeraldGreen: {
          50: '#EEF6F2',
          100: '#D6EBDF',
          500: '#2E7D5B',
          600: '#24664A',
          700: '#1B4F39',
        },
        roseDanger: {
          50: '#FDF1F2',
          100: '#FADCE0',
          200: '#F3B8C0',
          500: '#C0364C',
          600: '#A4293D',
          700: '#851F30',
        }
      },
      fontFamily: {
        sans: ['"DM Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
      },
      boxShadow: {
        'soft-sm': '0 1px 3px rgba(41, 35, 38, 0.04), 0 1px 2px rgba(41, 35, 38, 0.02)',
        'soft-md': '0 6px 20px -4px rgba(120, 22, 59, 0.07), 0 2px 6px -1px rgba(41, 35, 38, 0.04)',
        'soft-lg': '0 14px 36px -6px rgba(120, 22, 59, 0.09), 0 4px 14px -2px rgba(41, 35, 38, 0.05)',
        'soft-xl': '0 22px 48px -10px rgba(41, 35, 38, 0.12), 0 8px 18px -4px rgba(41, 35, 38, 0.05)',
        'coral-glow': '0 8px 24px -4px rgba(216, 90, 131, 0.28)',
        'brand-glow': '0 10px 28px -6px rgba(167, 25, 80, 0.26)',
      },
      borderRadius: {
        'xl': '10px',
        '2xl': '14px',
        '3xl': '18px',
      }
    },
  },
  plugins: [],
}
