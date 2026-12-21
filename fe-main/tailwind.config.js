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
        paper: token('paper'),
        sheet: { DEFAULT: token('sheet'), 2: token('sheet-2') },
        rule: { DEFAULT: token('rule'), strong: token('rule-strong') },
        ink: { DEFAULT: token('ink'), 2: token('ink-2'), 3: token('ink-3') },
        margin: { DEFAULT: token('margin'), ink: token('margin-ink') },
        pen: token('pen'),
        rail: {
          DEFAULT: token('rail'),
          ink: token('rail-ink'),
          'ink-2': token('rail-ink-2'),
          line: token('rail-line'),
        },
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

        // The shadcn primitives' names, pointed at the notebook.
        border: token('rule'),
        input: token('rule-strong'),
        ring: token('pen'),
        background: token('paper'),
        foreground: token('ink'),
        primary: { DEFAULT: token('ink'), foreground: token('sheet') },
        secondary: { DEFAULT: token('sheet-2'), foreground: token('ink') },
        destructive: { DEFAULT: token('danger'), foreground: token('sheet') },
        muted: { DEFAULT: token('sheet-2'), foreground: token('ink-3') },
        accent: { DEFAULT: token('sheet-2'), foreground: token('ink') },
        popover: { DEFAULT: token('sheet'), foreground: token('ink') },
        card: { DEFAULT: token('sheet'), foreground: token('ink') },
        sidebar: {
          DEFAULT: token('rail'),
          foreground: token('rail-ink'),
          primary: token('rail-ink'),
          'primary-foreground': token('rail'),
          accent: token('rail-line'),
          'accent-foreground': token('rail-ink'),
          border: token('rail-line'),
          ring: token('pen'),
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 1px)',
        sm: 'calc(var(--radius) - 2px)',
      },
      fontFamily: {
        sans: ['var(--font-archivo)', 'system-ui', 'sans-serif'],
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
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '4xl': ['2.375rem', { lineHeight: '2.75rem' }],
      },
      boxShadow: {
        // Paper lifted off paper: a real offset and a soft blur.
        sheet: '0 1px 2px rgb(var(--ink) / 0.06), 0 4px 12px -4px rgb(var(--ink) / 0.08)',
        float: '0 2px 4px rgb(var(--ink) / 0.08), 0 12px 32px -8px rgb(var(--ink) / 0.18)',
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
