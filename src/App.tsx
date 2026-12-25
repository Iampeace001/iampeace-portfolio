import { useRef, useState } from 'react'
import { ArrowDown, ArrowDownRight, ArrowRight, ArrowUpRight, Code2, Menu, PenTool, Play, X } from 'lucide-react'

const projects = [
  { title: 'Project One', label: 'UI/UX DESIGN', description: 'Add project type', year: 'Year', className: 'project-peer' },
  { title: 'Project Two', label: 'UI/UX DESIGN', description: 'Add project type', year: 'Year', className: 'project-bold' },
  { title: 'Project Three', label: 'FRONTEND DEVELOPMENT', description: 'Add project type', year: 'Year', className: 'project-blessing' },
]

const roles = [
  { name: 'UI/UX Designer', text: 'Designing clear, useful and thoughtful digital experiences.', icon: PenTool },
  { name: 'Frontend Developer', text: 'Building responsive interfaces from design to browser.', icon: Code2 },
]

function App() {
  const [flipped, setFlipped] = useState(false)
  const [swing, setSwing] = useState(0)
  const [swinging, setSwinging] = useState(false)
  const [returning, setReturning] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [scene, setScene] = useState(0)
  const pointerStart = useRef<{ x: number; moved: boolean } | null>(null)
  const swingValue = useRef(0)
  const returnFrame = useRef<number | undefined>(undefined)
  const activeScene = roles[scene]

  const startDrag = (event: React.PointerEvent<HTMLButtonElement>) => {
    window.cancelAnimationFrame(returnFrame.current ?? 0)
    setReturning(false)
    pointerStart.current = { x: event.clientX, moved: false }
    event.currentTarget.setPointerCapture(event.pointerId)
    setSwinging(true)
  }
  const moveDrag = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!pointerStart.current) return
    const delta = event.clientX - pointerStart.current.x
    if (Math.abs(delta) > 5) pointerStart.current.moved = true
    if (pointerStart.current.moved) {
      const angle = Math.max(-22, Math.min(22, -delta * 0.38))
      swingValue.current = angle
      setSwing(angle)
    }
  }
  const endDrag = () => {
    const moved = pointerStart.current?.moved ?? false
    if (!moved) setFlipped(value => !value)
    pointerStart.current = null
    setSwinging(false)
    if (moved) {
      setReturning(true)
      let angle = swingValue.current
      let velocity = 0
      let previous = performance.now()
      const settle = (now: number) => {
        const elapsed = Math.min(32, now - previous)
        previous = now
        velocity = (velocity - angle * 0.00016 * elapsed) * Math.pow(0.94, elapsed / 16)
        angle += velocity * elapsed
        if (Math.abs(angle) < 0.12 && Math.abs(velocity) < 0.012) {
          swingValue.current = 0
          setSwing(0)
          setReturning(false)
          return
        }
        swingValue.current = angle
        setSwing(angle)
        returnFrame.current = window.requestAnimationFrame(settle)
      }
      returnFrame.current = window.requestAnimationFrame(settle)
    }
  }

  return <main className="portfolio">
    <section className="hero-dark" id="home">
      <div className="hero-top"><a className="brand" href="#home">Your Name<span>.</span></a><a className="availability" href="#contact"><i />Available for opportunities</a><button className="mobile-menu" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button></div>
      <nav className={`mobile-nav${menuOpen ? ' open' : ''}`}><a href="#about" onClick={() => setMenuOpen(false)}>About</a><a href="#work" onClick={() => setMenuOpen(false)}>Work</a><a href="#showcase" onClick={() => setMenuOpen(false)}>Beyond the screen</a><a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a></nav>
      <div className="hero-words" aria-label="UI/UX designer and frontend developer"><h1 className="word-designer">UI/UX Designer<span>.</span></h1><h1 className="word-developer">Frontend Developer<span>.</span></h1>
        <div className={`id-wrap${swinging ? ' is-swinging' : ''}${returning ? ' is-returning' : ''}`} style={{ '--swing': `${swing}deg` } as React.CSSProperties}>
          <div className={`id-rope${flipped ? ' rope-flipped' : ''}`} />
          <button className={`id-card${flipped ? ' is-flipped' : ''}`} onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag} aria-label="Drag the card sideways to swing, or tap to flip it">
            <span className="id-face id-front"><span className="id-card-meta"><b>DESIGN PASSPORT</b><small>YOUR LOCATION</small></span><span className="photo-placeholder">YOUR PHOTO</span><strong>Your Name</strong><span className="id-title">UI/UX Designer &amp; Frontend Developer</span></span>
            <span className="id-face id-back"><span className="id-symbol">YN.</span><strong>Your intro goes<br/>here.</strong><span>UI/UX DESIGN · FRONTEND</span></span>
          </button>
        </div>
      </div>
      <div className="hero-hint">Drag me&nbsp; · &nbsp;Tap to flip</div>
      <a className="scroll-prompt" href="#about">SCROLL TO EXPLORE <ArrowDown size={21}/></a>
    </section>

    <section className="roles-section dark-section" id="roles"><div className="section-kicker"><span>02</span> / WHAT I DO</div><div className="roles-heading"><h2>More than one thing<span>.</span></h2><p>Different expressions of the same<br/>curiosity.</p></div><div className="role-list">{roles.map((role, index) => { const Icon = role.icon; return <article className="role-row" key={role.name}><span className="role-number">0{index + 1}</span><Icon className="role-icon" strokeWidth={1.5}/><h3>{role.name}<span>.</span></h3><p>{role.text}</p></article> })}</div></section>

    <section className="about-section cream-section" id="about"><div className="section-kicker"><span>01</span> / ABOUT</div><div className="about-layout"><div className="about-photo"><div className="photo-placeholder about-placeholder">YOUR PHOTO</div><span>YOUR NAME · YOUR LOCATION</span></div><div className="about-copy"><h2>Hello, I’m<br/><em>Your Name</em><span>.</span></h2><h3>Your Name</h3><p className="about-role">UI/UX Designer &amp; Frontend Developer</p><p>Add a short introduction about yourself, your design approach, and the kind of products you enjoy working on.</p><p>Share a little about your experience, interests, and what you bring to a team or project.</p><a className="text-arrow" href="#contact">Get in touch <ArrowDownRight size={18}/></a></div></div></section>

    <section className="work-section cream-section" id="work"><div className="section-kicker"><span>03</span> / SELECTED WORK</div><div className="work-heading"><h2>Selected projects<span>.</span></h2><p>Add a short introduction to<br/>your selected work.</p></div><div className="project-grid">{projects.map((project, index) => <a className={`project-card ${project.className}`} href="#case-studies" key={project.title}><div className="project-image"><div className="project-placeholder"><span>PROJECT PREVIEW</span><b>0{index + 1}</b></div><span className="project-arrow"><ArrowUpRight/></span></div><div className="project-label">{project.label}</div><div className="project-title-row"><h3>{project.title}</h3><ArrowRight className="project-title-arrow"/></div><div className="project-bottom"><p>{project.description}</p><span>{project.year}</span></div></a>)}</div><div className="work-links"><a href="#case-studies">Explore all projects <ArrowRight/></a><a href="#showcase">View live projects <ArrowRight/></a></div></section>

    <section className="showcase-section dark-section" id="showcase"><div className="section-kicker"><span>04</span> / MORE ABOUT ME</div><div className="showcase-heading"><h2>Beyond the pixels<span>.</span></h2><p>Add another side of your story<br/>or remove this section later.</p></div><div className="chapter-feature"><div className="chapter-image"><div className="chapter-placeholder">ADD A PHOTO OR VIDEO</div><span className="play-mark"><Play fill="currentColor"/></span></div><div className="chapter-info"><span>CHAPTER 0{scene + 1}</span><h3>{activeScene.name}<span>.</span></h3><p>{activeScene.text}</p></div><div className="chapter-controls"><button aria-label="Previous section" onClick={() => setScene((scene + roles.length - 1) % roles.length)}>←</button><span>0{scene + 1} &nbsp;/&nbsp; 0{roles.length}</span><button aria-label="Next section" onClick={() => setScene((scene + 1) % roles.length)}>→</button></div></div><div className="scene-list"><span>YOUR PRACTICE</span><span>SELECT A ROLE <ArrowDownRight size={15}/></span>{roles.map((role, index) => <button className={scene === index ? 'scene-active' : ''} key={role.name} onClick={() => setScene(index)}><span className="scene-thumb"><i>0{index + 1}</i></span><span><small>0{index + 1}</small> {role.name}</span></button>)}</div></section>

    <section className="case-section cream-section" id="case-studies"><div className="case-sidebar"><a className="case-brand" href="#home">Your Name</a><span>WORK</span><a className="active" href="#case-studies">Case Studies</a><a href="#work">Live Projects</a><span>PROFILE</span><a href="#about">About Me</a><a href="#roles">Experience</a><span>CONNECT</span><a href="#contact">Contact</a></div><div className="case-main"><div className="case-top"><span>Your Name　/　Case Studies</span><a href="#contact"><i/> Available</a><a href="#contact">Contact</a></div>{projects.map(project => <article className="case-row" key={project.title}><div className="case-text"><span>{project.year} · {project.label}</span><h2>{project.title}</h2><p>Add a short overview of the project, your role, and the problem you helped solve.</p><a href="#work">Open case study <ArrowRight size={17}/></a></div><div className="case-placeholder">PROJECT PREVIEW</div></article>)}</div></section>

    <section className="contact-section cream-section" id="contact"><div className="section-kicker"><span>05</span> / LET’S CONNECT</div><h2>Have something in mind?<br/><em>Let’s make it happen</em><span>.</span></h2><div className="contact-bottom"><p>Whether it’s a product idea, a design challenge, a collaboration or an opportunity to teach and share knowledge, I’d love to hear about it.</p><div><a className="contact-button" href="mailto:">Start a conversation <ArrowUpRight size={18}/></a><a className="text-arrow" href="#work">Explore my work <ArrowRight size={18}/></a></div></div></section>

    <footer className="footer cream-section"><a className="footer-brand" href="#home">Your Name<span>.</span></a><nav><a href="#home">Home</a><a href="#work">Work</a><a href="#about">About</a><a href="#contact">Contact</a><a href="#contact">Social link</a><a href="#contact">Social link</a></nav><div className="footer-bottom"><span>© Your Name</span><span>Designed &amp; built with intention.</span></div></footer>
  </main>
}

export default App
