import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Link, NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import { BookOpen, CheckCircle2, FileText, Globe, MessagesSquare, Inbox as InboxIcon, LayoutDashboard, MailOpen, Plus, Search } from 'lucide-react'
import '@fontsource-variable/source-sans-3/index.css'
import './styles.css'
import { StoreProvider, useStore } from './store'
import Dashboard from './pages/Dashboard'
import List from './pages/List'
import Detail from './pages/Detail'
import NewApp from './pages/NewApp'
import Reply from './pages/Reply'
import Intake from './pages/Intake'
import Inbox from './pages/Inbox'
import PortalRequests from './pages/PortalRequests'
import Guide from './pages/Guide'
import Portal from './portal/Portal'
import { EMEKDASLAR } from './data/refs'
import { gozleyen } from './routing'
import { MenyuDuyme, SehifeBasi, useMenyu } from './components/Menyu'
import './mobile.css'

function Shell() {
  const { mails, toast, apps, user, setUser, sorgular } = useStore()
  const sorgu = sorgular.filter(s => s.status === 'Gözləyir').length
  const mene = apps.reduce((n, a) => n + gozleyen(a, user).length, 0)
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const { ac, setAc, ref } = useMenyu<HTMLElement>()
  const yeni = mails.filter(m => m.state === 'yeni').length
  return <div className="shell">
    <aside className="side" ref={ref}>
      <Link to="/" className="brand"><b>Ombudsman Aparatı</b><span>Elektron sənəd dövriyyəsi</span></Link>
      <MenyuDuyme ac={ac} setAc={setAc} id="esas-menyu" say={mene + yeni + sorgu} />
      <nav id="esas-menyu" className={ac ? 'ac' : ''} aria-label="Əsas menyu">
        <NavLink to="/" end><LayoutDashboard size={18} />İş masası</NavLink>
        <NavLink to="/mene"><InboxIcon size={18} />Mənə göndərilənlər{mene > 0 && <i>{mene}</i>}</NavLink>
        <NavLink to="/poct"><MailOpen size={18} />E-poçt qəbulu{yeni > 0 && <i>{yeni}</i>}</NavLink>
        <NavLink to="/muracietler"><FileText size={18} />Vətəndaş müraciətləri</NavLink>
        <NavLink to="/portal-sorgulari"><MessagesSquare size={18} />Portal sorğuları{sorgu > 0 && <i>{sorgu}</i>}</NavLink>
        <NavLink to="/beledci"><BookOpen size={18} />Bələdçi</NavLink>
        <Link to="/portal" className="p-kec"><Globe size={18} />Vətəndaş portalını aç</Link>
      </nav>
      <div className="next"><h3>Növbəti mərhələlər</h3><p>Təşkilat müraciətləri</p><p>Xaric olan sənədlər</p><p>Hesabatlar</p><p>İnzibatçı paneli</p></div>
    </aside>
    <div className="main">
      <header className="top">
        <form role="search" onSubmit={e => { e.preventDefault(); nav('/muracietler?q=' + encodeURIComponent(q.trim())) }}>
          <Search size={17} /><input value={q} onChange={e => setQ(e.target.value)} aria-label="Bütün müraciətlərdə axtarış" placeholder="Ad, FİN, telefon və ya qeydiyyat nömrəsi" />
        </form>
        <span className="demo">Prototip: nümunə məlumatlar</span>
        <label className="usr">İstifadəçi<select value={user} onChange={e => setUser(e.target.value)}>{EMEKDASLAR.map(g => <optgroup key={g.qrup} label={g.qrup}>{g.adlar.map(x => <option key={x}>{x}</option>)}</optgroup>)}</select></label>
        <Link className="btn primary" to="/muracietler/yeni"><Plus size={17} />Yeni müraciət</Link>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/mene" element={<Inbox />} />
          <Route path="/poct" element={<Intake />} />
          <Route path="/portal-sorgulari" element={<PortalRequests />} />
          <Route path="/beledci" element={<Guide />} />
          <Route path="/muracietler" element={<List />} />
          <Route path="/muracietler/yeni" element={<NewApp />} />
          <Route path="/muracietler/:id/cavab" element={<Reply />} />
          <Route path="/muracietler/:id" element={<Detail />} />
          <Route path="*" element={<div className="empty"><h2>Səhifə tapılmadı</h2><Link to="/">İş masasına qayıt</Link></div>} />
        </Routes>
      </main>
    </div>
    <div aria-live="polite" className="toast-wrap">{toast && <div className="toast"><CheckCircle2 size={18} />{toast}</div>}</div>
  </div>
}
createRoot(document.getElementById('root')!).render(<StrictMode><HashRouter><SehifeBasi /><StoreProvider><Routes><Route path="/portal/*" element={<Portal />} /><Route path="*" element={<Shell />} /></Routes></StoreProvider></HashRouter></StrictMode>)
