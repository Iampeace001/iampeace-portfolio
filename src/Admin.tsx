import { useEffect, useState, type FormEvent } from 'react'
import { Check, ImagePlus, LogOut, Plus, Save, Trash2, Upload, X } from 'lucide-react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './lib/supabase'
import type { Project, ProjectCategory } from './types/portfolio'

type ProjectRecord = Project & { published: boolean; sort_order: number }
type ProjectForm = Omit<ProjectRecord, 'id' | 'imageUrl' | 'imagePath'> & {
  id?: string
  imageUrl: string
  imagePath: string
  previousImagePath: string
  liveUrl: string
  repoUrl: string
  prototypeUrl: string
}
const emptyForm = (): ProjectForm => ({ title: '', subtitle: '', category: 'End-to-end', kind: '', year: new Date().getFullYear().toString(), tools: [], theme: 'ledger', visual: 'ledger', imageUrl: '', imagePath: '', previousImagePath: '', problem: '', approach: '', implementation: '', takeaway: '', links: [], published: false, sort_order: 0, liveUrl: '', repoUrl: '', prototypeUrl: '' })
const categories: ProjectCategory[] = ['End-to-end', 'Product design', 'Frontend']
const visuals: Project['visual'][] = ['ledger', 'orbit', 'fieldnotes']

function fromRecord(row: Record<string, unknown>): ProjectRecord {
  return { id: String(row.id), title: String(row.title ?? ''), subtitle: String(row.subtitle ?? ''), category: row.category as ProjectCategory, kind: String(row.kind ?? ''), year: String(row.year ?? ''), tools: row.tools as string[] ?? [], theme: String(row.theme ?? 'ledger'), visual: row.visual as Project['visual'], imageUrl: row.image_url as string | null, imagePath: row.image_path as string | null, problem: String(row.problem ?? ''), approach: String(row.approach ?? ''), implementation: String(row.implementation ?? ''), takeaway: String(row.takeaway ?? ''), links: row.links as Project['links'] ?? [], published: Boolean(row.published), sort_order: Number(row.sort_order ?? 0) }
}

function toForm(project?: ProjectRecord): ProjectForm {
  const form = emptyForm()
  if (!project) return form
  return { ...form, ...project, imageUrl: project.imageUrl ?? '', imagePath: project.imagePath ?? '', previousImagePath: project.imagePath ?? '', liveUrl: project.links.find(link => link.label === 'Live site')?.href ?? '', repoUrl: project.links.find(link => link.label === 'Source code')?.href ?? '', prototypeUrl: project.links.find(link => link.label === 'Prototype')?.href ?? '' }
}

function makeLinks(form: ProjectForm): Project['links'] {
  return [
    { label: 'Live site', href: form.liveUrl.trim() },
    { label: 'Source code', href: form.repoUrl.trim() },
    { label: 'Prototype', href: form.prototypeUrl.trim() },
  ].filter(link => link.href)
}

export default function Admin() {
  const [session, setSession] = useState<Session | null>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rows, setRows] = useState<ProjectRecord[]>([])
  const [form, setForm] = useState<ProjectForm | null>(null)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')

  const loadRows = async () => {
    if (!supabase) return
    const { data, error } = await supabase.from('portfolio_projects').select('*').order('sort_order').order('created_at', { ascending: false })
    if (error) { setNotice(error.message); return }
    setRows((data ?? []).map(row => fromRecord(row as Record<string, unknown>)))
  }

  useEffect(() => {
    if (!supabase) return
    void supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => listener.subscription.unsubscribe()
  }, [])
  useEffect(() => { if (session?.user.app_metadata.role === 'portfolio_admin') void loadRows() }, [session])

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!supabase) return
    setBusy(true); setNotice('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (error) setNotice(error.message)
    setPassword('')
  }

  const saveProject = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!supabase || !form) return
    setBusy(true); setNotice('')
    let imageUrl = form.imageUrl || null
    let imagePath = form.imagePath || null
    if (imageFile) {
      const safeName = imageFile.name.toLowerCase().replace(/[^a-z0-9.-]+/g, '-')
      const nextPath = `${crypto.randomUUID()}-${safeName}`
      const { error: uploadError } = await supabase.storage.from('portfolio-projects').upload(nextPath, imageFile, { contentType: imageFile.type, upsert: false })
      if (uploadError) { setNotice(`Image upload failed: ${uploadError.message}`); setBusy(false); return }
      imagePath = nextPath
      imageUrl = supabase.storage.from('portfolio-projects').getPublicUrl(nextPath).data.publicUrl
    }
    const payload = { title: form.title.trim(), subtitle: form.subtitle.trim(), category: form.category, kind: form.kind.trim(), year: form.year.trim(), tools: form.tools, theme: form.theme, visual: form.visual, image_url: imageUrl, image_path: imagePath, problem: form.problem.trim(), approach: form.approach.trim(), implementation: form.implementation.trim(), takeaway: form.takeaway.trim(), links: makeLinks(form), published: form.published, sort_order: form.sort_order }
    const result = form.id
      ? await supabase.from('portfolio_projects').update(payload).eq('id', form.id).select().single()
      : await supabase.from('portfolio_projects').insert(payload).select().single()
    if (result.error) {
      if (imageFile && imagePath) await supabase.storage.from('portfolio-projects').remove([imagePath])
      setNotice(`Could not save project: ${result.error.message}`); setBusy(false); return
    }
    if (form.previousImagePath && form.previousImagePath !== imagePath) await supabase.storage.from('portfolio-projects').remove([form.previousImagePath])
    setBusy(false); setForm(null); setImageFile(null); setNotice('Project saved. Published projects appear on your portfolio.')
    await loadRows()
  }

  const deleteProject = async (project: ProjectRecord) => {
    if (!supabase || !window.confirm(`Delete “${project.title}”? This cannot be undone.`)) return
    setBusy(true)
    const { error } = await supabase.from('portfolio_projects').delete().eq('id', project.id)
    if (error) setNotice(error.message)
    else {
      if (project.imagePath) await supabase.storage.from('portfolio-projects').remove([project.imagePath])
      setNotice(`“${project.title}” deleted.`)
      await loadRows()
    }
    setBusy(false)
  }

  if (!supabase) return <div className="admin-page"><a className="admin-back" href="/">← Back to portfolio</a><section className="admin-login"><div className="admin-kicker">ONE-TIME SETUP NEEDED</div><h1>Connect your portfolio manager.</h1><p>Add your Supabase project URL and publishable key to a <code>.env.local</code> file, then restart the development server. See the setup guide in README.</p><a className="admin-primary" href="/">Back to portfolio</a></section></div>

  if (!session) return <div className="admin-page"><a className="admin-back" href="/">← Back to portfolio</a><form className="admin-login" onSubmit={signIn}><div className="admin-mark">a<span>.</span></div><div className="admin-kicker">PRIVATE PORTFOLIO MANAGER</div><h1>Welcome back.</h1><p>Sign in to add, edit, and publish your work.</p><label>Email address<input type="email" autoComplete="username" required value={email} onChange={event => setEmail(event.target.value)} /></label><label>Password<input type="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} /></label>{notice && <div className="admin-alert" role="alert">{notice}</div>}<button className="admin-primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button><span className="admin-hint">Only the portfolio owner can sign in. Public registration is not available.</span></form></div>

  if (session.user.app_metadata.role !== 'portfolio_admin') return <div className="admin-page"><section className="admin-login"><div className="admin-kicker">ACCOUNT NOT AUTHORIZED</div><h1>Admin access isn’t enabled.</h1><p>This signed-in account needs the <code>portfolio_admin</code> role in Supabase Auth app metadata. Follow the setup guide, then sign out and back in.</p><button className="admin-primary" onClick={() => void supabase?.auth.signOut()}>Sign out</button></section></div>

  return <div className="admin-page"><header className="admin-header"><a className="admin-back" href="/">← View portfolio</a><div className="admin-user"><span>{session.user.email}</span><button onClick={() => void supabase?.auth.signOut()}><LogOut size={15}/> Sign out</button></div></header><main className="admin-main"><div className="admin-title-row"><div><div className="admin-kicker">CONTENT STUDIO</div><h1>Your projects<span>.</span></h1><p>Manage the work visitors see on your portfolio.</p></div><button className="admin-primary admin-new" onClick={() => { setImageFile(null); setForm(toForm()); setNotice('') }}><Plus size={17}/> Add a project</button></div>{notice && <div className="admin-notice" role="status"><Check size={16}/>{notice}</div>}{rows.length === 0 ? <div className="admin-empty"><ImagePlus size={25}/><h2>Your work goes here.</h2><p>Add a project and publish it when it’s ready.</p><button className="admin-secondary" onClick={() => { setImageFile(null); setForm(toForm()) }}><Plus size={15}/> Add your first project</button></div> : <div className="admin-list">{rows.map(project => <article className="admin-row" key={project.id}><div className="admin-thumb">{project.imageUrl ? <img src={project.imageUrl} alt=""/> : <span>{project.title.slice(0, 1)}</span>}</div><div className="admin-project-info"><span>{project.category} · {project.year}</span><h2>{project.title}</h2><p>{project.subtitle}</p></div><span className={`publish-pill${project.published ? ' is-published' : ''}`}><i/>{project.published ? 'Published' : 'Draft'}</span><div className="admin-row-actions"><button onClick={() => { setImageFile(null); setForm(toForm(project)); setNotice('') }}>Edit</button><button aria-label={`Delete ${project.title}`} onClick={() => void deleteProject(project)} disabled={busy}><Trash2 size={15}/></button></div></article>)}</div>}</main>

  {form && <div className="editor-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setForm(null) }}><form className="project-editor" onSubmit={saveProject}><header className="editor-header"><div><div className="admin-kicker">PROJECT DETAILS</div><h2>{form.id ? 'Edit project' : 'New project'}</h2></div><button type="button" className="editor-close" onClick={() => setForm(null)} aria-label="Close editor"><X size={20}/></button></header><div className="editor-body"><label>Project title<input required maxLength={80} value={form.title} onChange={event => setForm({ ...form, title: event.target.value })} placeholder="e.g. A better way to plan"/></label><label>Short description<input required maxLength={150} value={form.subtitle} onChange={event => setForm({ ...form, subtitle: event.target.value })} placeholder="One sentence about the outcome"/></label><div className="admin-form-grid"><label>Project type<select value={form.category} onChange={event => setForm({ ...form, category: event.target.value as ProjectCategory })}>{categories.map(category => <option key={category}>{category}</option>)}</select></label><label>Year<input value={form.year} onChange={event => setForm({ ...form, year: event.target.value })} /></label></div><label>Card label<input value={form.kind} onChange={event => setForm({ ...form, kind: event.target.value })} placeholder="e.g. FINANCE · PRODUCT DESIGN"/></label><label>Tools and skills <small>Separate each with a comma.</small><input value={form.tools.join(', ')} onChange={event => setForm({ ...form, tools: event.target.value.split(',').map(item => item.trim()).filter(Boolean) })} placeholder="Figma, React, TypeScript"/></label><div className="admin-form-grid"><label>Preview style<select value={form.visual} onChange={event => setForm({ ...form, visual: event.target.value as Project['visual'], theme: event.target.value })}>{visuals.map(visual => <option key={visual} value={visual}>{visual[0].toUpperCase() + visual.slice(1)}</option>)}</select></label><label>Display order<input type="number" value={form.sort_order} onChange={event => setForm({ ...form, sort_order: Number(event.target.value) })}/></label></div><label className="upload-zone"><input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={event => setImageFile(event.target.files?.[0] ?? null)}/><span className="upload-icon"><Upload size={19}/></span><b>{imageFile?.name ?? (form.imageUrl ? 'Replace project cover image' : 'Upload a project cover image')}</b><small>JPG, PNG, WebP, or AVIF · max 8 MB</small></label>{(imageFile || form.imageUrl) && <div className="image-preview"><img src={imageFile ? URL.createObjectURL(imageFile) : form.imageUrl} alt="Project cover preview"/><button type="button" onClick={() => { setImageFile(null); setForm({ ...form, imageUrl: '', imagePath: '' }) }}><X size={14}/> Remove image</button></div>}<fieldset className="case-fields"><legend>Case study</legend><label>The problem<textarea required rows={4} value={form.problem} onChange={event => setForm({ ...form, problem: event.target.value })} placeholder="What challenge were you solving?"/></label><label>Design decisions<textarea required rows={4} value={form.approach} onChange={event => setForm({ ...form, approach: event.target.value })} placeholder="How did you shape the experience?"/></label><label>How you built it<textarea required rows={4} value={form.implementation} onChange={event => setForm({ ...form, implementation: event.target.value })} placeholder="What did you implement?"/></label><label>Impact and takeaways<textarea required rows={3} value={form.takeaway} onChange={event => setForm({ ...form, takeaway: event.target.value })} placeholder="What changed or what did you learn?"/></label></fieldset><div className="admin-link-fields"><div className="admin-kicker">PROJECT LINKS <small>Optional</small></div><label>Live site<input type="url" value={form.liveUrl} onChange={event => setForm({ ...form, liveUrl: event.target.value })} placeholder="https://"/></label><label>Source code<input type="url" value={form.repoUrl} onChange={event => setForm({ ...form, repoUrl: event.target.value })} placeholder="https://github.com/…"/></label><label>Design prototype<input type="url" value={form.prototypeUrl} onChange={event => setForm({ ...form, prototypeUrl: event.target.value })} placeholder="https://figma.com/…"/></label></div><label className="publish-check"><input type="checkbox" checked={form.published} onChange={event => setForm({ ...form, published: event.target.checked })}/><span><b>Publish this project</b><small>Published work is visible to all portfolio visitors.</small></span></label></div><footer className="editor-footer"><button type="button" className="admin-secondary" onClick={() => setForm(null)}>Cancel</button><button className="admin-primary" disabled={busy}><Save size={16}/>{busy ? 'Saving…' : 'Save project'}</button></footer></form></div>}
  </div>
}
