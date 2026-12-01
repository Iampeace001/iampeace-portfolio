export type ProjectCategory = 'End-to-end' | 'Product design' | 'Frontend'

export interface ProjectLink {
  label: string
  href: string
}

export interface CaseStudySection {
  title: string
  body: string
}

export interface Project {
  id: string
  title: string
  subtitle: string
  category: ProjectCategory
  kind: string
  year: string
  tools: string[]
  theme: string
  visual: 'ledger' | 'orbit' | 'fieldnotes'
  imageUrl?: string | null
  imagePath?: string | null
  problem: string
  approach: string
  implementation: string
  takeaway: string
  links: ProjectLink[]
}
