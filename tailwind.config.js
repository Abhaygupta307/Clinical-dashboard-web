/** @type {import('tailwindcss').Config} */

const plugin = require('tailwindcss/plugin')

module.exports = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx,scss}',
    './app/**/*.{js,ts,jsx,tsx,mdx,scss}',
    './src/**/*.{js,ts,jsx,tsx,mdx,scss}',
  ],
  theme: {
    fontFamily: {
      sans: ['var(--font-inter)', 'Inter', 'sans-serif'],
      serif: ['var(--font-inter)', 'Inter', 'serif'],
    },
    container: {
      center: true,
      padding: '2rem',
      screens: {
        '2xl': '1344px',
        ipad768: '769px',
      },
    },
    extend: {
      fontFamily: {
        text: 'Inter',
        base: 'Inter',
      },
      screens: {
        'md+1': '769px',
      },
      colors: {
        'rating-yellow': '#EAD300',
        'dark-base': '#1F1A24',
        'dark-green': '#003220',
        'dark-grey': '#212121',
        'light-green': '#00C389',
        'athena-surface': '#EFEAF7',
        'athena-text': '#622FB4',
        green: '#1D3221',
        mint: '#66DBB8',
        slate: '#668479',
        success: '#29845A',
        'neutral-dark': '#303030',
        'site-neutral': '#F7F7F7',
        'surface-hover': '#F1F1F1',
        'neutral-primary': '#303030',
        'neutral-secondary': '#616161',
        'light-slate': '#D9E0DE',
        'warm-grey': '#6E6259',
        'meduim-warm-grey': '#A8A19B',
        'light-warm-grey': '#BDB5B3',
        'site-background': '#F5F5F4',
        'surface-tertiary': '#F3F3F3',
        'surface-border': '#e3e3e3',
        'border-secondary': '#EBEBEB',
        'dark-mode-green': '#203F38',
        'button-hover-green': '#005234',
        warning: '#5E4200',
        'surface-selected': '#fafafa',
        'warning-text': '#251A00',
        'fill-warning': '#FFB800',
        'surface-warning': '#FFF1E3',
        info: '#0094D5',
        'fill-info': '#91D0FF',
        'info-text': '#00527C',
        'info-secondary': '#E0F0FF',
        'bg-info': '#EAF4FF',
        coral: '#FF585D',
        'critical-text': '#8E1F0B',
        critical: '#E51C00',
        salmon: '#FF9B9E',
        rose: '#FFE6E7',
        formInputError: '#FFEBEB',
        'critical-secondary': '#FEDAD9',
        'dark-mode-bg': '#121212',
        cornsilk: '#FFF8DC',
        'alice-blue': '#F0F8FF',
        'light-steel-blue': '#B0C4DE',
        'light-blue-grey': '#D3E1E8',
        'light-mint': '#D9F6ED',
        'light-gray-200': '#e5e7eb',
        'golden-yellow': '#FFB800',
        'dark-gray': '#1a1a1a12',
        'white-smoke': '#FDFDFD',
        light: '#FFF',
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        chart: {
          1: 'hsl(var(--chart-1))',
          2: 'hsl(var(--chart-2))',
          3: 'hsl(var(--chart-3))',
          4: 'hsl(var(--chart-4))',
          5: 'hsl(var(--chart-5))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      keyframes: {
        'accordion-down': {
          from: {
            height: '0',
          },
          to: {
            height: 'var(--radix-accordion-content-height)',
          },
        },
        'accordion-up': {
          from: {
            height: 'var(--radix-accordion-content-height)',
          },
          to: {
            height: '0',
          },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        bounce: 'bounce 1s infinite',
      },
      fontSize: {
        sm: ['var(--font-size-sm)', 'var(--line-height-sm)'],
        base: ['var(--font-size-base)', 'var(--line-height-base)'],
        lg: ['var(--font-size-base)', 'var(--line-height-base)'],
        md: ['var(--font-size-md)', 'var(--line-height-md)'],
        xs: ['var(--font-size-xs)', 'var(--line-height-xs)'],
        'heading-sm': [
          'var(--font-size-heading-sm)',
          'var(--line-height-heading-sm)',
        ],
        'heading-md': [
          'var(--font-size-heading-md)',
          'var(--line-height-heading-md)',
        ],
        'heading-lg': [
          'var(--font-size-heading-lg)',
          'var(--line-height-heading-lg)',
        ],
        'heading-xs': [
          'var(--font-size-heading-xs)',
          'var(--line-height-heading-xs)',
        ],
        'heading-1x': [
          'var(--font-size-heading-1x)',
          'var(--line-height-heading-1x)',
        ],
        'heading-2x': [
          'var(--font-size-heading-2x)',
          'var(--line-height-heading-2x)',
        ],
        'heading-3x': [
          'var(--font-size-heading-3x)',
          'var(--line-height-heading-3x)',
        ],
      },
      boxShadow: {
        'dark-gray': '0px 3px 1px 1px dark-gray',
      },
    },
  },
  plugins: [
    require('tailwindcss-animate'),
    plugin(function ({ addVariant }) {
      addVariant('big', ':is(.big &)')
    }),
  ],
}
