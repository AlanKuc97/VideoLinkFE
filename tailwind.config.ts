
import type {Config} from 'tailwindcss';

export default {
  // The app is dark only: the root layout always sets the `dark` class
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        code: ['monospace'],
      },
      colors: {
        brand: {
          base: '#160729',
          violet: '#3B146B',
          purple: '#7B208F',
          magenta: '#C9349B',
          pink: '#F36A78',
          coral: '#F87572',
          orange: '#FF9B55',
          yellow: '#FFB458',
          lavender: '#D4C6E6',
        },
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        chart: {
          '1': 'hsl(var(--chart-1))',
          '2': 'hsl(var(--chart-2))',
          '3': 'hsl(var(--chart-3))',
          '4': 'hsl(var(--chart-4))',
          '5': 'hsl(var(--chart-5))',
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
        'radar-pulse': {
          '0%': { transform: 'scale(0.35)', opacity: '0.9' },
          '100%': { transform: 'scale(1.85)', opacity: '0' },
        },
        'fade-slide-up': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'radar-pulse': 'radar-pulse 2.8s cubic-bezier(0.22, 1, 0.36, 1) infinite',
        'fade-slide-up': 'fade-slide-up 0.28s ease-out both',
      },
      boxShadow: {
        glass: '0 20px 50px rgb(0 0 0 / 0.35)',
        glow: '0 0 8px #FFB458',
        cta: '0 10px 28px -6px rgb(243 106 120 / 0.55)',
        next: '0 8px 22px -4px rgb(255 155 85 / 0.5)',
      },
      backgroundImage: {
        'brand-cta': 'linear-gradient(135deg, #C9349B 0%, #F36A78 52%, #FF9B55 100%)',
        'brand-next': 'linear-gradient(135deg, #FF9B55 0%, #FFB458 100%)',
        'brand-logo': 'linear-gradient(135deg, #C9349B 0%, #F36A78 55%, #FFB458 100%)',
        'brand-radar': 'linear-gradient(135deg, #7B208F 0%, #C9349B 50%, #F36A78 100%)',
        'brand-ring': 'linear-gradient(135deg, #F36A78, #FF9B55, #FFB458)',
        'brand-stage':
          'radial-gradient(circle at 30% 25%, #7B208F 0%, #3B146B 48%, #160729 100%)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
} satisfies Config;
