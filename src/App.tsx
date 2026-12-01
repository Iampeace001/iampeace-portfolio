import { useEffect, useMemo, useState } from 'react'
import { ArrowDown, ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, Check, Code2, Copy, Figma, Github, Linkedin, Menu, Moon, MoveUpRight, Palette, Sun, X } from 'lucide-react'
import { projects } from './data/projects'
import type { Project, ProjectCategory } from './types/portfolio'
import { supabase } from './lib/supabase'

const filters = ['All work', 'End-to-end', 'Product design', 'Frontend'] as const
type Filter = typeof filters[number]
const email = 'hello@yourname.design'

function ProjectArt({ visual, large = false, imageUrl, alt = '' }: { visual: Project['visual']; large?: boolean; imageUrl?: string | null; alt?: string }) {
  if (imageUrl) return <img className={large ? 'dialog-photo' : 'project-photo'} src={imageUrl} alt={alt} />
  if (visual === 'ledger') return <div className={`art art-ledger${large ? ' art-large' : ''}`} aria-label="Ledger finance dashboard concept preview" role="img">
    <div className="ledger-window"><div className="window-top"><span className="tiny-brand"><i /> ledger</span><span className="window-period">Overview　⌄</span></div><div className="ledger-content"><div className="ledger-greeting">MONDAY, MAY 12 <b>· GOOD MORNING, ALEX</b></div><div className="ledger-title">Your money,<br /><em>in perspective.</em></div><div className="ledger-balance"><small>TOTAL BALANCE</small><strong>$24,680<span>.80</span></strong><div className="balance-note">↗ 8.2% <span>vs. last month</span></div></div><div className="ledger-bottom"><div className="mini-card"><small>THIS MONTH</small><b>$3,240</b><span>of $4,500 budget</span><div className="meter"><i /></div></div><div className="mini-card"><small>SAFE TO SPEND</small><b>$1,280</b><span>until June 1</span></div><div className="ledger-chart"><div className="chart-bars"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div><div className="chart-labels"><span>01</span><span>08</span><span>15</span><span>22</span><span>31</span></div></div></div></div></div></div>
  if (visual === 'orbit') return <div className={`art art-orbit${large ? ' art-large' : ''}`} aria-label="Orbit collaborative project board concept preview" role="img"><div className="orbit-app"><aside className="orbit-rail"><span className="orbit-logo">o.</span><span>⌂</span><span>▧</span><span>◷</span><span>✳</span><span className="rail-avatar">A</span></aside><section className="orbit-main"><div className="orbit-top"><span>Workspace <b>/ Studio</b></span><span className="avatar-stack"><i>A</i><i>M</i><i>J</i><b>+</b></span></div><div className="orbit-head"><div><small>MONDAY, MAY 19</small><h3>Good morning, Alex <span>✳</span></h3><p>Here’s what’s moving this week.</p></div><button>＋ New project</button></div><div className="orbit-stats"><div><small>IN PROGRESS</small><b>04 <i>projects</i></b></div><div><small>THIS WEEK</small><b>08 <i>milestones</i></b></div><div><small>ON TRACK</small><b>92%</b></div></div><div className="orbit-project-head"><b>Your projects</b><span>All projects　⌄</span></div><div className="orbit-project"><i className="project-dot dot-purple">✳</i><div><b>Brand refresh</b><small>Design system · 3 milestones</small></div><span className="status">On track</span><div className="progress"><i style={{width:'72%'}} /></div><small>72%</small></div><div className="orbit-project"><i className="project-dot dot-yellow">↗</i><div><b>Spring launch</b><small>Marketing · 5 milestones</small></div><span className="status status-warm">In review</span><div className="progress"><i style={{width:'48%'}} /></div><small>48%</small></div></section></div></div>
  return <div className={`art art-fieldnotes${large ? ' art-large' : ''}`} aria-label="Fieldnotes editorial publication concept preview" role="img"><div className="field-page"><div className="field-nav"><b>fieldnotes<span>.</span></b><span>ESSAYS　 NOTES　 ABOUT</span><i>↗</i></div><div className="field-feature"><small>ISSUE NO. 08　·　MAY 2025</small><h3>On paying<br />attention<span>.</span></h3><p>Small observations on making a life with more room to notice.</p><div className="field-by"><i>✳</i> WORDS BY ALEX MORGAN <span>7 MIN READ</span></div></div><div className="field-lower"><span>IN THIS ISSUE</span><p>01　The shape of a morning <i>↗</i></p><p>02　Notes from a quiet city <i>↗</i></p><p>03　A practice of looking <i>↗</i></p></div><div className="field-blob" /></div></div>
}

function App() {
  const [filter, setFilter] = useState<Filter>('All work')
  const [work, setWork] = useState<Project[]>(projects)
  const [active, setActive] = useState<Project | null>(null)
  const [dark, setDark] = useState(false)
  const [copied, setCopied] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const visible = useMemo(() => filter === 'All work' ? work : work.filter(p => p.category.toLowerCase() === filter.toLowerCase()), [filter, work])

  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light' }, [dark])
  useEffect(() => {
    if (!supabase) return
    void supabase.from('portfolio_projects').select('*').eq('published', true).order('sort_order').then(({ data, error }) => {
      if (!error && data) setWork(data.map(row => ({
        id: String(row.id), title: row.title, subtitle: row.subtitle, category: row.category as ProjectCategory,
        kind: row.kind, year: row.year, tools: row.tools, theme: row.theme,
        visual: row.visual as Project['visual'], imageUrl: row.image_url,
        problem: row.problem, approach: row.approach, implementation: row.implementation,
        takeaway: row.takeaway, links: row.links,
      })))
    })
  }, [])
  useEffect(() => {
    if (!active) return
    const prior = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActive(null)
      if (event.key === 'Tab') {
        const dialog = document.querySelector<HTMLElement>('.case-dialog')
        const items = dialog ? [...dialog.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')] : []
        if (items.length === 0) return
        const first = items[0]
        const last = items[items.length - 1]
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    const close = document.querySelector<HTMLButtonElement>('.dialog-close')
    close?.focus()
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; prior?.focus() }
  }, [active])

  const copyEmail = async () => {
    try { await navigator.clipboard.writeText(email); setCopied(true); window.setTimeout(() => setCopied(false), 2200) }
    catch { window.location.href = `mailto:${email}` }
  }
  const categoryLabel = (category: ProjectCategory) => category === 'End-to-end' ? 'DESIGN + CODE' : category === 'Product design' ? 'PRODUCT DESIGN' : 'FRONTEND'

  return <div className="site-shell">
    <header className="topbar"><a className="wordmark" href="#home" aria-label="Alex Morgan, home"><span className="wordmark-icon">a<span>.</span></span><span className="wordmark-name">ALEX MORGAN</span></a><button className="menu-toggle" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={20}/> : <Menu size={20}/>}</button><nav className={`main-nav${menuOpen ? ' nav-open' : ''}`} aria-label="Main navigation"><a href="#work" onClick={() => setMenuOpen(false)}>Work</a><a href="#about" onClick={() => setMenuOpen(false)}>About</a><a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a><span className="nav-divider"/><button className="theme-toggle" onClick={() => setDark(!dark)} aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}>{dark ? <Sun size={16}/> : <Moon size={16}/>}</button><a className="nav-cta" href="#contact">Let’s talk <ArrowUpRight size={14}/></a></nav></header>

    <main id="home"><section className="hero section-wrap"><div className="hero-copy"><div className="eyebrow"><span className="availability-dot"/> OPEN TO SELECT OPPORTUNITIES <span className="eyebrow-line"/></div><h1>I make digital<br/>feel a little more<br/><em>human.</em></h1><p className="hero-intro">I’m Alex — a product designer and frontend engineer turning thoughtful ideas into useful, considered experiences.</p><div className="hero-actions"><a href="#work" className="button button-dark">Explore my work <ArrowDownRight size={16}/></a><a href="#contact" className="text-link">A little about me <ArrowDown size={14}/></a></div><div className="hero-socials"><a href="https://github.com/" target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={16}/></a><a href="https://www.figma.com/" target="_blank" rel="noreferrer" aria-label="Figma"><Figma size={16}/></a><a href="https://www.linkedin.com/" target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={16}/></a><span>BASED IN LAGOS, NG</span></div></div>
      <div className="hero-art" aria-label="A collection of interface sketches and color studies"><div className="art-paper paper-back"><div className="paper-top"><span>IDEAS, IN PROGRESS</span><span>01 / 03</span></div><div className="sketch-lines"><i/><i/><i/><i/><i/></div><div className="paper-note">make it<br/><em>make sense.</em></div><div className="paper-stamp">DESIGN<br/>STUDIO<br/>✳</div></div><div className="art-paper paper-front"><div className="swatch swatch-red"/><div className="swatch swatch-lilac"/><div className="swatch swatch-cream"/><div className="swatch swatch-green"/><div className="palette-caption">A palette for<br/>something good.</div><div className="palette-meta">COLOR STUDY — 04<br/>FIG. 01</div></div><div className="floating-note"><span>✳</span><div><b>DESIGN</b><small>meets engineering</small></div><ArrowUpRight size={15}/></div><div className="art-scribble" aria-hidden="true">✳</div></div>
      <a className="scroll-cue" href="#work"><span>SCROLL TO EXPLORE</span><span className="scroll-line"/></a></section>

    <section className="work-section section-wrap" id="work"><div className="section-heading"><div><div className="eyebrow">A FEW THINGS I’VE MADE <span className="eyebrow-line"/></div><h2>Selected work<span className="accent-dot">.</span></h2></div><p>A mix of product thinking and hands-on making.<br/>Each project starts with a real human question.</p></div><div className="filter-row" role="group" aria-label="Filter projects">{filters.map(option => <button key={option} className={`filter-chip${filter === option ? ' selected' : ''}`} aria-pressed={filter === option} onClick={() => setFilter(option)}>{option}<span>{option === 'All work' ? work.length.toString().padStart(2, '0') : work.filter(p => option === 'End-to-end' ? p.category === 'End-to-end' : p.category.toLowerCase() === option.toLowerCase()).length.toString().padStart(2, '0')}</span></button>)}</div><div className="project-grid">{visible.map((project, index) => <article className="project-card" key={project.id} style={{'--card-index': index} as React.CSSProperties}><button className={`project-visual ${project.theme}`} onClick={() => setActive(project)} aria-label={`Open ${project.title} case study`}><ProjectArt visual={project.visual} imageUrl={project.imageUrl} alt={`${project.title} preview`}/><span className="visual-open"><ArrowUpRight size={19}/></span><span className="visual-index">{String(index + 1).padStart(2, '0')} — {String(work.length).padStart(2, '0')}</span></button><div className="project-meta"><span>{categoryLabel(project.category)}</span><span>{project.year}</span></div><button className="project-title" onClick={() => setActive(project)}>{project.title}<ArrowUpRight size={17}/></button><p className="project-summary">{project.subtitle}</p><div className="project-tools">{project.tools.slice(0, 3).map(tool => <span key={tool}>{tool}</span>)}</div></article>)}</div><div className="work-footnote"><span><i/> A SMALL SELECTION, WITH ROOM FOR WHAT’S NEXT</span><a href="#contact">Have a project in mind? <ArrowRight size={14}/></a></div></section>

    <section className="about-section" id="about"><div className="section-wrap about-inner"><div className="about-aside"><div className="eyebrow">A BIT ABOUT ME <span className="eyebrow-line"/></div><div className="about-stamp"><span>THOUGHTFUL<br/>BY DESIGN</span><i>✳</i><small>EST. ALWAYS LEARNING</small></div></div><div className="about-copy"><h2>Curious by nature.<br/><em>Careful by choice.</em></h2><p className="about-lead">I like the part where a fuzzy idea starts to make sense — and the equally satisfying part where it becomes real.</p><p>My practice sits between product design and frontend engineering. That means I can zoom out to understand the problem, shape the experience, and stay close enough to the code to make sure the details feel right.</p><p>I care about accessible, genuinely useful work, clear collaboration, and the small moments of craft that make a digital product feel considered.</p><a className="inline-arrow" href="#contact">A little more about working together <ArrowUpRight size={15}/></a></div><div className="capabilities"><div className="capability"><div className="cap-icon"><Palette size={20}/></div><div><span>01 / PRODUCT & UI/UX</span><h3>Make it matter.</h3><p>Research & discovery · User flows · Prototyping · Design systems · Accessibility</p></div></div><div className="capability"><div className="cap-icon"><Code2 size={20}/></div><div><span>02 / FRONTEND ENGINEERING</span><h3>Make it work.</h3><p>React · TypeScript · JavaScript · Responsive UI · REST APIs · Git & CI/CD</p></div></div></div></div></section>

    <section className="contact-section section-wrap" id="contact"><div className="contact-left"><div className="eyebrow">THE NEXT CHAPTER <span className="eyebrow-line"/></div><h2>Have a good one<br/>in <em>mind?</em></h2><p>I’d love to hear about it. Whether it’s a role, a collaboration, or just a good conversation — my inbox is open.</p><a className="contact-email" href={`mailto:${email}`}>{email}<ArrowUpRight size={18}/></a></div><div className="contact-right"><button className="copy-button" onClick={copyEmail}>{copied ? <Check size={17}/> : <Copy size={17}/>} {copied ? 'Email copied' : 'Copy email address'}</button><div className="contact-socials"><span>FIND ME ELSEWHERE</span><a href="https://www.linkedin.com/" target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={14}/></a><a href="https://github.com/" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={14}/></a><a href="https://www.figma.com/" target="_blank" rel="noreferrer">Figma <ArrowUpRight size={14}/></a></div><div className="contact-note"><span>✳</span> CURRENTLY EXPLORING WHAT’S NEXT</div></div></section></main>

    <footer className="footer section-wrap"><a className="wordmark" href="#home"><span className="wordmark-icon">a<span>.</span></span><span className="wordmark-name">ALEX MORGAN</span></a><span>DESIGNED WITH INTENTION · BUILT WITH CARE</span><a href="#home">BACK TO TOP ↑</a><span>© 2025 ALEX MORGAN</span></footer>

    <div className="live-region" aria-live="polite" aria-atomic="true">{copied ? 'Email address copied to clipboard.' : ''}</div>
    {active && <div className="dialog-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setActive(null) }}><section className="case-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title"><button className="dialog-close" aria-label="Close case study" onClick={() => setActive(null)}><X size={20}/></button><div className="dialog-scroll"><div className="dialog-art"><ProjectArt visual={active.visual} imageUrl={active.imageUrl} alt={`${active.title} preview`} large/></div><div className="dialog-content"><button className="back-link" onClick={() => setActive(null)}><ArrowLeft size={15}/> BACK TO SELECTED WORK</button><div className="dialog-kicker">{categoryLabel(active.category)} <span>·</span> {active.year}</div><h2 id="dialog-title">{active.title}<span className="accent-dot">.</span></h2><p className="dialog-subtitle">{active.subtitle}</p><div className="dialog-tools">{active.tools.map(tool => <span key={tool}>{tool}</span>)}</div><div className="case-block"><span>01 — THE QUESTION</span><p>{active.problem}</p></div><div className="case-block"><span>02 — THE DESIGN</span><p>{active.approach}</p></div><div className="case-block"><span>03 — THE BUILD</span><p>{active.implementation}</p></div><div className="case-block"><span>04 — THE TAKEAWAY</span><p>{active.takeaway}</p></div><div className="case-links">{active.links.map(link => <a key={link.label} href={link.href} target="_blank" rel="noreferrer">{link.label}<MoveUpRight size={15}/></a>)}</div>{!supabase && <p className="concept-note">Project concepts for portfolio presentation. Replace sample case details and links with your published work.</p>}</div></div></section></div>}
  </div>
}

export default App
