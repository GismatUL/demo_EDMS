import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, BadgeCheck, CalendarDays, CheckCircle2, FileQuestion, FileText, GraduationCap, LogOut, Phone, Search } from 'lucide-react'
import '../portal.css'
import { Field } from '../components/ui'
import { adSoyad, useStore } from '../store'
import { EMAIL_RE, FIN_RE, TODAY } from '../util'
import { BAXILMIR, ELAQE, izah, MERKEZLER, merheleAd } from './data'
import Submit from './Submit'
import { MyApps, MyProfile, MyRequests, Notifications, Overview, Track } from './Cabinet'
import { sexsGetir, tesdiqSorgusu } from '../api/client'
import { TelInput } from '../components/TelInput'
import { telTam, telXeta } from '../tel'
import { ataAdi } from '../cavab'
import { TEST_USER } from '../data/testUser'
import type { Person } from '../data/types'
import { InfoRequest, Visit } from './Services'
import { MenyuDuyme, useMenyu } from '../components/Menyu'

export default function Portal() {
  const { sessiya, portalCixis, personOf, toast } = useStore()
  const p = sessiya?.personId ? personOf(sessiya.personId) : null
  const { ac, setAc, ref } = useMenyu<HTMLElement>()
  return <div className="portal">
    <div className="p-demo"><span>Prototip: nümunə məlumatlar</span><Link to="/beledci">Bələdçi</Link><Link to="/">Daxili sistemə keç</Link></div>
    <header className="p-top" ref={ref}><div className="p-in"><Link to="/portal" className="p-brand"><b>Ombudsman Aparatı</b><span>Vətəndaş portalı</span></Link>
      <nav id="portal-menyu" className={ac ? 'ac' : ''} aria-label="Portal menyusu"><NavLink to="/portal/kabinet">Şəxsi kabinet</NavLink><NavLink to="/portal/muraciet">Müraciət et</NavLink><NavLink to="/portal/sorgu">İnformasiya sorğusu</NavLink><NavLink to="/portal/qebul">Qəbula yazıl</NavLink></nav>
      {sessiya ? <div className="p-kim"><span>{p?.fin ? adSoyad(p) : sessiya.email}</span><button className="btn small" onClick={portalCixis}><LogOut size={15} />Çıxış</button></div> : <Link className="btn" to="/portal/giris">Daxil ol</Link>}<MenyuDuyme ac={ac} setAc={setAc} id="portal-menyu" /></div></header>
    <main className="p-main"><Routes>
      <Route index element={<Home />} />
      <Route path="giris" element={<Login />} />
      <Route path="kabinet" element={<Qorunan><Overview /></Qorunan>} />
      <Route path="kabinet/muracietler" element={<Qorunan><MyApps /></Qorunan>} />
      <Route path="kabinet/sorgular" element={<Qorunan><MyRequests /></Qorunan>} />
      <Route path="kabinet/bildirisler" element={<Qorunan><Notifications /></Qorunan>} />
      <Route path="kabinet/profil" element={<Qorunan><MyProfile /></Qorunan>} />
      <Route path="kabinet/:id" element={<Qorunan><Track /></Qorunan>} />
      <Route path="muraciet" element={<Qorunan><Submit /></Qorunan>} />
      <Route path="sorgu" element={<Qorunan><InfoRequest /></Qorunan>} />
      <Route path="qebul" element={<Qorunan><Visit /></Qorunan>} />
      <Route path="*" element={<div className="empty"><h2>Səhifə tapılmadı</h2><Link to="/portal">Ana səhifəyə qayıt</Link></div>} />
    </Routes></main>
    <footer className="p-foot"><div className="p-in"><p><b>Çağrı mərkəzi {ELAQE.telefon}</b>Gecə-gündüz işləyir</p><p><b>Qəbul</b>{ELAQE.saat}</p><p><b>Ünvan</b>{ELAQE.unvan}</p><p><b>E-poçt</b>{ELAQE.email}</p></div></footer>
    <div aria-live="polite" className="toast-wrap">{toast && <div className="toast"><CheckCircle2 size={18} />{toast}</div>}</div>
  </div>
}

/** Giriş tələb edir; FİN təsdiqlənməyibsə, əvvəlcə şəxsi məlumat istənilir. */
function Qorunan({ children }: { children: ReactNode }) {
  const { sessiya, people } = useStore(), loc = useLocation()
  if (!sessiya) return <Navigate to="/portal/giris" replace state={{ geri: loc.pathname }} />
  return people.find(p => p.id === sessiya.personId)?.fin ? children : <Profile />
}

function Home() {
  const { apps, personOf } = useStore()
  const [no, setNo] = useState(''), [fin, setFin] = useState(''), [res, setRes] = useState<string | null>(null)
  const yoxla = (e: FormEvent) => { e.preventDefault(); const a = apps.find(x => x.no === no.trim() && personOf(x.personId).fin === fin.trim().toUpperCase()); setRes(a ? a.id : '') }
  const a = apps.find(x => x.id === res)
  return <>
    <section className="p-hero"><div className="p-in">
      <div><h1>Hüququnuz pozulubsa, Ombudsmana buradan müraciət edin</h1><p>Müraciətinizi göndərin, hansı mərhələdə olduğunu izləyin və rəsmi cavabı burada alın. Müraciət pulsuzdur.</p>
        <div className="acts"><Link className="btn primary big" to="/portal/muraciet">Müraciət et<ArrowRight size={18} /></Link><Link className="btn big" to="/portal/kabinet">Şəxsi kabinet</Link></div></div>
      <form className="p-izle" onSubmit={yoxla}><h2>Müraciətimi yoxla</h2><p>Poçt, e-poçt və ya qəbulda verdiyiniz müraciəti də yoxlaya bilərsiniz.</p>
        <Field label="Qeydiyyat nömrəsi"><input value={no} placeholder="2-34/1-4325/2026" onChange={e => { setNo(e.target.value); setRes(null) }} /></Field><Field label="FİN"><input value={fin} maxLength={7} autoComplete="off" onChange={e => { setFin(e.target.value); setRes(null) }} /></Field>
        <button className="btn dark full" disabled={!no.trim() || !fin.trim()}><Search size={17} />Yoxla</button>
        <div aria-live="polite">{a ? <div className="note yasil blk"><b>{merheleAd(a)}</b><p>{izah(a).replace('Rəsmi cavab aşağıdadır.', 'Cavabı oxumaq üçün portala daxil olun.')}</p></div> : res === '' && <div className="note sari">Bu nömrə və FİN üzrə müraciət tapılmadı. Məlumatı yoxlayın və ya {ELAQE.telefon} nömrəsinə zəng edin.</div>}</div></form>
    </div></section>
    <section className="p-in p-sec"><h2>Xidmətlər</h2><ul className="p-xid">
      {[[FileText, 'Müraciət', 'Şikayət, ərizə və ya təklif göndərin, sənəd əlavə edin.', '/portal/muraciet'], [FileQuestion, 'İnformasiya sorğusu', 'Ümumi və ya fərdi məlumat üçün sorğu göndərin.', '/portal/sorgu'], [CalendarDays, 'Qəbula yazılma', 'Bakıda və ya regional mərkəzdə görüş vaxtı seçin.', '/portal/qebul']].map(([I, ad, t, to]) => { const Ic = I as typeof FileText; return <li key={ad as string}><Link to={to as string}><Ic size={24} /><span><b>{ad as string}</b>{t as string}</span></Link></li> })}
      <li><a href="tel:916"><Phone size={24} /><span><b>Çağrı mərkəzi {ELAQE.telefon}</b>Təcili hallarda dərhal zəng edin.</span></a></li>
      <li><a href="https://ombudsman.az/az/pages/22" target="_blank" rel="noreferrer"><GraduationCap size={24} /><span><b>Hüquqi maarifləndirmə</b>Rəsmi saytdakı materiallar (yeni pəncərədə).</span></a></li>
    </ul></section>
    <section className="p-in p-sec p-iki"><div><h2>Hansı müraciətlərə baxılmır</h2><ul className="p-siy">{BAXILMIR.map(b => <li key={b}>{b}</li>)}</ul><p className="hint">Əmin deyilsinizsə, müraciət edin: qərarı Aparat verir.</p></div>
      <div><h2>Regional mərkəzlər</h2><ul className="p-siy">{MERKEZLER.map(b => <li key={b}>{b}</li>)}</ul></div></section>
  </>
}

function Login() {
  const { portalGiris, sessiya } = useStore(), nav = useNavigate(), loc = useLocation()
  const geri = (loc.state as { geri?: string } | null)?.geri ?? '/portal/kabinet'
  const [email, setEmail] = useState(''), [kod, setKod] = useState(''), [adim, setAdim] = useState(1), [err, setErr] = useState('')
  if (sessiya) return <Navigate to={geri} replace />
  const davam = (e: FormEvent) => {
    e.preventDefault()
    if (adim === 1) return EMAIL_RE.test(email.trim()) ? (setAdim(2), setErr('')) : setErr('E-poçt ünvanını düzgün daxil edin')
    if (kod !== '123456') return setErr('Kod yanlışdır')
    portalGiris(email); nav(geri, { replace: true })
  }
  return <form className="p-kart dar" onSubmit={davam} noValidate><h1>Portala giriş</h1>
    {adim === 1 ? <><p>E-poçt ünvanınıza birdəfəlik kod göndəriləcək. Aparata əvvəl e-poçtla yazmısınızsa, həmin ünvandan istifadə edin.</p>
      <Field label="E-poçt" err={err}><input type="email" autoFocus autoComplete="email" value={email} onChange={e => { setEmail(e.target.value); setErr('') }} /></Field><button className="btn primary big full">Kod göndər</button>
      <div className="p-num"><b>Nümunə hesablar</b>{[[TEST_USER.email, 'Test istifadəçi, ilk giriş'], ['vetendas0@example.com', 'Vaqif, 20 müraciəti var'], ['n.yeni@example.com', 'Nigar, yalnız e-poçtla yazıb'], ['aytan.s@example.com', 'Aytən, yeni istifadəçi']].map(([m, t]) => <button type="button" key={m} onClick={() => { setEmail(m); setErr('') }}>{m}<span>{t}</span></button>)}</div></>
      : <><p>{email.trim()} ünvanına kod göndərildi. Kod 10 dəqiqə etibarlıdır.</p><Field label="Birdəfəlik kod" err={err} hint="Nümunə kod: 123456"><input inputMode="numeric" autoComplete="one-time-code" autoFocus maxLength={6} value={kod} onChange={e => { setKod(e.target.value.replace(/\D/g, '')); setErr('') }} /></Field><button className="btn primary big full">Daxil ol</button><button type="button" className="btn link" onClick={() => { setAdim(1); setErr(''); setKod('') }}>Başqa ünvan</button></>}
  </form>
}

/** İlk giriş: vətəndaş FİN və doğum tarixini yazır, qalanını reyestr API-si doldurur. */
function Profile() {
  const { profilTamamla } = useStore()
  const [f, setF] = useState({ fin: '', dogum: '', tel: '' }), [p, setP] = useState<Person | null>(null), [yuk, setYuk] = useState(false), [err, setErr] = useState<Record<string, string>>({})
  const up = (k: keyof typeof f, v: string) => { setF({ ...f, [k]: v }); if (k !== 'tel') setP(null); setErr(e => ({ ...e, [k]: '', umumi: '' })) }
  const yolla = async (e: FormEvent) => {
    e.preventDefault(); if (yuk) return
    const n: Record<string, string> = {}
    if (!FIN_RE.test(f.fin)) n.fin = 'FİN 7 simvoldan ibarət olmalıdır'
    if (!f.dogum) n.dogum = 'Doğum tarixini daxil edin'
    const tel = telTam(f.tel)
    if (p && telXeta(tel)) n.tel = telXeta(tel)
    setErr(n); if (Object.keys(n).length) return
    if (p) return profilTamamla(p, tel)
    setYuk(true); const r = await sexsGetir(tesdiqSorgusu(f.fin, f.dogum)); setYuk(false)
    // Hansı sahənin səhv olduğu deyilmir ki, başqasının məlumatı öyrənilə bilməsin
    if (r) setP(r); else setErr({ umumi: 'Bu FİN və doğum tarixi üzrə məlumat tapılmadı. Şəxsiyyət vəsiqəsindəki kimi yazdığınızı yoxlayın.' })
  }
  return <form className="p-kart" onSubmit={yolla} noValidate><h1>Şəxsi məlumatlarınızı tamamlayın</h1><p>FİN və doğum tarixinizi yazın, qalan məlumat reyestrdən gətiriləcək. Bu addım məcburidir və bir dəfə edilir.</p>
    <div className="form two"><Field label="FİN" req err={err.fin} hint="Şəxsiyyət vəsiqəsindəki 7 simvollu kod"><input value={f.fin} maxLength={7} disabled={yuk} autoComplete="off" onChange={e => up('fin', e.target.value.replace(/[iıİ]/g, 'I').toUpperCase().replace(/[^A-Z0-9]/g, ''))} /></Field><Field label="Doğum tarixi" req err={err.dogum}><input type="date" max={TODAY} disabled={yuk} value={f.dogum} onChange={e => up('dogum', e.target.value)} /></Field></div>
    <div aria-live="polite">{p && <div className="p-rey"><p><BadgeCheck size={18} /><b>Məlumat reyestrdən gətirildi</b></p><dl><dt>Soyadı</dt><dd>{p.soyad}</dd><dt>Adı</dt><dd>{p.ad}</dd><dt>Ata adı</dt><dd>{ataAdi(p)}</dd><dt>Cinsi</dt><dd>{p.cins}</dd><dt>Qeydiyyat ünvanı</dt><dd>{p.rayon}, {p.unvan}</dd></dl></div>}</div>
    {p && <Field label="Mobil" req err={err.tel} hint="Bildirişlər SMS ilə də göndərilir"><TelInput value={f.tel} onChange={v => up('tel', v)} /></Field>}
    {err.umumi && <p className="yerr" role="alert">{err.umumi}</p>}<button className="btn primary big" disabled={yuk}>{p ? 'Təsdiqlə və davam et' : yuk ? 'Yoxlanılır…' : 'Məlumatlarımı gətir'}</button>
    {!p && <div className="p-num"><b>Nümunə məlumat</b>{[[TEST_USER.fin!, TEST_USER.dogum, TEST_USER.tel, 'Test istifadəçi'], ['5NMN555', '1988-03-14', '0500000055', 'Kərimli Nigar'], ['5NMN777', '1990-06-11', '0500000090', 'Səfərova Aytən']].map(([fin, dogum, tel, ad]) => <button type="button" key={fin} disabled={yuk} onClick={() => { setF({ fin, dogum, tel }); setErr({}) }}>{ad}<span>{fin}</span></button>)}</div>}
  </form>
}
