/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#2563EB', light: '#EFF6FF', dark: '#1D4ED8' },
        surface: '#F7F9FC',
        card:    '#FFFFFF',
        border:  '#E5E7EB',
        ink:     '#111827',
        muted:   '#6B7280',
        dark:    { 1:'#0f0f1a', 2:'#1a1a2e', 3:'#16213e' },
      },
      fontSize: {
        xs:   ['11px', { lineHeight: '16px' }],
        sm:   ['13px', { lineHeight: '20px' }],
        base: ['14px', { lineHeight: '22px' }],
        lg:   ['16px', { lineHeight: '24px' }],
        xl:   ['18px', { lineHeight: '28px' }],
        '2xl':['20px', { lineHeight: '30px' }],
        '3xl':['24px', { lineHeight: '32px' }],
      },
      spacing: {
        '1':  '4px',  '2':  '8px',  '3':  '12px', '4':  '16px',
        '5':  '20px', '6':  '24px', '7':  '28px', '8':  '32px',
        '9':  '36px', '10': '40px', '12': '48px', '14': '56px',
        '16': '64px', '20': '80px', '24': '96px',
      },
      fontFamily: { sans: ['Inter', '-apple-system', 'sans-serif'] },
      boxShadow: {
        card:       '0 1px 3px rgba(0,0,0,0.08)',
        'card-hover':'0 4px 12px rgba(0,0,0,0.10)',
      }
    }
  },
  plugins: []
}
