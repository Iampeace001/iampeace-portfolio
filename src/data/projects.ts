import type { Project } from '../types/portfolio'

export const projects: Project[] = [
  {
    id: 'ledger', title: 'Ledger', subtitle: 'A calmer way to see the whole picture.', category: 'End-to-end',
    kind: 'FINANCE · PRODUCT DESIGN + CODE', year: '2025', tools: ['Research', 'Figma', 'React', 'TypeScript'], theme: 'ledger', visual: 'ledger',
    problem: 'Personal finance tools often surface numbers without helping people understand what to do next. This concept explores a more reassuring way to make everyday spending legible.',
    approach: 'A compact overview brings spending, upcoming bills, and a monthly goal together. Soft color, clear labels, and a deliberately quiet hierarchy make the next useful detail easy to find.',
    implementation: 'Built as a responsive React interface with reusable summary cards, typed sample data, and accessible chart summaries. The visualizations pair color with labels so the information remains understandable without color.',
    takeaway: 'A financial dashboard can feel both information-rich and calm when the hierarchy follows the decisions a person needs to make.', links: [{ label: 'View prototype', href: 'https://www.figma.com/' }]
  },
  {
    id: 'orbit', title: 'Orbit', subtitle: 'Make the work visible. Keep the team in sync.', category: 'Product design',
    kind: 'COLLABORATION · PRODUCT DESIGN', year: '2025', tools: ['Product strategy', 'Figma', 'Prototyping'], theme: 'orbit', visual: 'orbit',
    problem: 'Project updates are spread across conversations, boards, and docs. This concept gives a small team a shared view of priorities and momentum without adding another noisy feed.',
    approach: 'A weekly view places milestones in context, makes ownership explicit, and gives each project a small amount of room to explain its status. Filters stay close to the content they change.',
    implementation: 'The interaction model is organized around projects, milestones, and owners. Components use clear labels and predictable states, with a layout designed to scale from laptop to mobile.',
    takeaway: 'Shared context reduces the need for status chasing. The interface should help teams see progress, then get out of their way.', links: [{ label: 'View prototype', href: 'https://www.figma.com/' }]
  },
  {
    id: 'fieldnotes', title: 'Fieldnotes', subtitle: 'A tiny publishing home for curious minds.', category: 'Frontend',
    kind: 'EDITORIAL · FRONTEND ENGINEERING', year: '2024', tools: ['React', 'TypeScript', 'CSS'], theme: 'fieldnotes', visual: 'fieldnotes',
    problem: 'A reading experience can lose its character when its interface competes with the writing. This build explores a small, fast home for essays, notes, and reading lists.',
    approach: 'An editorial type scale, generous line length, and subtle color give each article room to breathe. The index is simple to scan and easy to browse by topic.',
    implementation: 'Built with reusable React components and strict TypeScript types. Responsive spacing, semantic article markup, visible focus styles, and reduced-motion support are included throughout.',
    takeaway: 'When the content is the product, performance and restraint are part of the design system.', links: [{ label: 'Source code', href: 'https://github.com/' }]
  }
]
