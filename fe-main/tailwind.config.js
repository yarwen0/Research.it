/** @type {import('tailwindcss').Config} */

// Every colour is an RGB-channel variable from globals.css, so light and dark
// swap in one place and opacity modifiers (`bg-ink/10`) keep working.
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

module.exports = {
  darkMode: 'class',
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: token('canvas'),
        surface: { DEFAULT: token('surface'), 2: token('surface-2') },
        line: { DEFAULT: token('line'), strong: token('line-strong') },
        ink: { DEFAULT: token('ink'), 2: token('ink-2'), 3: token('ink-3') },
        accent: {
          DEFAULT: token('accent'),
          ink: token('accent-ink'),
          soft: token('accent-soft'),
          foreground: token('on-accent'),
        },
        'on-accent': token('on-accent'),
        highlight: token('highlight'),
        warn: { DEFAULT: token('warn'), bg: token('warn-bg') },
        ok: token('ok'),
        danger: { DEFAULT: token('danger'), bg: token('danger-bg') },
        series: {
          1: token('series-1'),
          2: token('series-2'),
          3: token('series-3'),
          4: token('series-4'),
          5: token('series-5'),
          6: token('series-6'),
          7: token('series-7'),
          8: token('series-8'),
        },
        seq: {
          0: token('seq-0'),
          1: token('seq-1'),
          2: token('seq-2'),
          3: token('seq-3'),
          4: token('seq-4'),
          5: token('seq-5'),
          6: token('seq-6'),
        },

        // Retired names, kept until every component reads the new ones.
        paper: token('paper'),
        sheet: { DEFAULT: token('sheet'), 2: token('sheet-2') },
        rule: { DEFAULT: token('rule'), strong: token('rule-strong') },
        margin: { DEFAULT: token('margin'), ink: token('margin-ink') },
        pen: token('pen'),
        rail: {
          DEFAULT: token('rail'),
          ink: token('rail-ink'),
          'ink-2': token('rail-ink-2'),
          line: token('rail-line'),
        },

        // The shadcn primitives' names, pointed at the same tokens.
        border: token('line'),
        input: token('line-strong'),
        ring: token('accent'),
        background: token('canvas'),
        foreground: token('ink'),
        primary: { DEFAULT: token('accent'), foreground: token('on-accent') },
        secondary: { DEFAULT: token('surface-2'), foreground: token('ink') },
        destructive: { DEFAULT: token('danger'), foreground: token('canvas') },
        muted: { DEFAULT: token('surface-2'), foreground: token('ink-3') },
        popover: { DEFAULT: token('canvas'), foreground: token('ink') },
        card: { DEFAULT: token('surface'), foreground: token('ink') },
        sidebar: {
          DEFAULT: token('sidebar'),
          foreground: token('ink'),
          primary: token('accent'),
          'primary-foreground': token('on-accent'),
          accent: token('surface-2'),
          'accent-foreground': token('ink'),
          border: token('line'),
          ring: token('accent'),
        },
      },
      borderRadius: {
        xl: '0.75rem',
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
        mono: ['var(--font-jetbrains-mono)', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        // Operate density: 15px reading size, a clear step to headings.
        xs: ['0.75rem', { lineHeight: '1rem' }],
        sm: ['0.8125rem', { lineHeight: '1.25rem' }],
        base: ['0.9375rem', { lineHeight: '1.5rem' }],
        lg: ['1.0625rem', { lineHeight: '1.625rem' }],
        xl: ['1.25rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.375rem' }],
        '4xl': ['2.375rem', { lineHeight: '2.875rem' }],
        '5xl': ['2.875rem', { lineHeight: '3.25rem' }],
      },
      boxShadow: {
        // A card resting on the page, and a panel floating over it.
        sheet: '0 1px 2px rgb(var(--ink) / 0.05), 0 1px 3px rgb(var(--ink) / 0.04)',
        card: '0 1px 2px rgb(var(--ink) / 0.05), 0 1px 3px rgb(var(--ink) / 0.04)',
        float: '0 2px 6px rgb(var(--ink) / 0.06), 0 12px 32px -8px rgb(var(--ink) / 0.16)',
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
