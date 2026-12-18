import { defineConfig } from 'vitepress'

const repo = 'https://github.com/deepak-mishra/react-best-practices'

export default defineConfig({
  title: 'React Best Practices',
  description:
    'A short book on how React renders, why it re-renders, and how to fix the performance problems that follow. Every claim has a test.',
  base: '/react-best-practices/',
  cleanUrls: true,
  lastUpdated: true,
  themeConfig: {
    outline: { level: [2, 3], label: 'In this chapter' },
    search: { provider: 'local' },
    socialLinks: [{ icon: 'github', link: repo }],
    editLink: { pattern: `${repo}/edit/master/book/:path`, text: 'Suggest a fix for this page' },
    docFooter: { prev: 'Previous chapter', next: 'Next chapter' },
    sidebar: [
      { text: 'Read this first', link: '/' },
      {
        text: 'Foundations',
        items: [
          { text: '1. How React renders', link: '/01-how-react-renders' },
          { text: '2. Effects', link: '/02-effects' },
        ],
      },
      {
        text: 'Performance',
        items: [
          { text: '3. Memoization and the Compiler', link: '/03-memoization' },
          { text: '4. State, context and stores', link: '/04-state-and-context' },
          { text: '5. Concurrent rendering', link: '/05-concurrent-rendering' },
          { text: '6. Big lists', link: '/06-big-lists' },
        ],
      },
      {
        text: 'React 19 in practice',
        items: [{ text: '7. Actions and forms', link: '/07-actions-and-forms' }],
      },
      {
        text: 'Working method',
        items: [
          { text: '8. Measuring before you fix', link: '/08-measuring' },
          { text: '9. A review checklist', link: '/09-review-checklist' },
        ],
      },
      {
        text: 'Deep dive',
        items: [{ text: '10. Hooks in depth', link: '/10-hooks-in-depth' }],
      },
    ],
    footer: { message: 'MIT licensed. Examples run on React 19.3.' },
  },
})
