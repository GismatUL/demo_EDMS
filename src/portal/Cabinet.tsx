import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, NavLink, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BadgeCheck, Bell, Check, FileText, MessageCircle, Plus } from 'lucide-react'
import { Vereq } from '../components/Vereq'
import { Yazisma } from '../components/Yazisma'
import { Field } from '../components/ui'
import { TelInput } from '../components/TelInput'
import { telTam, telXeta } from '../tel'
import { ataAdi } from '../cavab'
import { useStore } from '../store'
import type { App } from '../data/types'
import { fmt, fmtUzun } from '../util'
import { bildirisler, izah, MERHELE, merhele, merheleAd, mesajGozleyir } from './data'

const TON = ['mavi', 'petrol', 'benov', 'yasil']

/** Şəxsi kabinetin bütün səhifələri üçün ortaq başlıq və bölmələr */
function Kabinet({ basliq, alt, children }: { basliq: string; alt?: string; children: ReactNode }) {
  const { gorunen, sessiya, personOf } = useStore(), n = gorunen.filter(mesajGozleyir).length, tab = useRef<HTMLElement>(null)
  // Dar ekranda aktiv bölmə görünən yerə çəkilir
  useEffect(() => { const t = tab.current, x = t?.querySelector<HTMLElement>('.active'); if (t && x) t.scrollLeft = x.offsetLeft - t.offsetLeft - (t.clientWidth - x.offsetWidth) / 2 }, [])
  return <div className="p-in p-sec"><div className="head"><div><h1>{basliq}</h1>{alt && <p>{alt}</p>}</div><Link className="btn primary" to="/portal/muraciet"><Plus size={17} />Yeni müraciət</Link></div>
    <nav className="p-tab" ref={tab} aria-label="Kabinet bölmələri"><NavLink to="/portal/kabinet" end>İcmal</NavLink><NavLink to="/portal/kabinet/muracietler">Müraciətlər{n > 0 && <i>{n}</i>}</NavLink><NavLink to="/portal/kabinet/sorgular">Sorğular və qəbul</NavLink><NavLink to="/portal/kabinet/bildirisler">Bildirişlər</NavLink><NavLink to="/portal/kabinet/profil">Profilim</NavLink></nav>
    {personOf(sessiya!.personId!).email.toLowerCase() !== sessiya!.email && <div className="note mavi blk p-ara">Bu hesabdan göndərilən müraciətlər göstərilir. Başqa ünvandan və ya kağızla verdiyiniz müraciətlər şəxsiyyətiniz əlavə yoxlanıldıqdan sonra görünəcək.</div>}
    {children}</div>
}
const Setir = ({ a }: { a: App }) => <li><Link to={'/portal/kabinet/' + a.id}><span><b>{a.qisa}</b><small>{a.no}, {fmt(a.date)}</small></span>{mesajGozleyir(a) && <span className="tag narinci">Sizdən məlumat gözlənilir</span>}<span className={'tag ' + TON[merhele(a)]}>{merheleAd(a)}</span></Link></li>
const Bos = () => <div className="p-kart orta"><h2>Hələ müraciətiniz yoxdur</h2><Link className="btn primary" to="/portal/muraciet">Müraciət et</Link></div>

function Merheleler({ a, metn }: { a: App; metn: string }) {
  const m = merhele(a), bagli = m === 3
  return <><ol>{MERHELE.map((s, i) => <li key={s} className={i < m || bagli ? 'ok' : i === m ? 'cari' : ''} aria-current={i === m ? 'step' : undefined}><i>{i < m || bagli ? <Check size={16} /> : i + 1}</i>{s}</li>)}</ol><p>{metn}</p></>
}
const Bildirisler = ({ l }: { l: ReturnType<typeof bildirisler> }) => <ul className="p-bil">{l.map((b, i) => <li key={i}><Link to={'/portal/kabinet/' + b.appId}>{b.nov === 'mesaj' ? <MessageCircle size={19} /> : b.nov === 'cavab' ? <BadgeCheck size={19} /> : <Bell size={19} />}<span><b>{b.metn}</b><small>{b.qisa}, {fmt(b.tarix)}</small></span></Link></li>)}</ul>

export function Overview() {
  const { sessiya, gorunen, personOf } = useStore(), p = personOf(sessiya!.personId!)
  const gozleyir = gorunen.filter(mesajGozleyir), son = gorunen.find(a => merhele(a) < 3), bil = bildirisler(gorunen)
  const cavabli = gorunen.filter(a => merhele(a) === 3).length
  return <Kabinet basliq={`Salam, ${p.ad}`} alt={gorunen.length ? `${gorunen.length} müraciətiniz var: ${gorunen.length - cavabli} baxılır, ${cavabli} cavablandırılıb` : undefined}>
    {gozleyir.map(a => <Link key={a.id} className="p-is" to={'/portal/kabinet/' + a.id}><MessageCircle size={22} /><span><b>Sizdən məlumat gözlənilir</b>{a.qisa}: "{a.yazisma!.at(-1)!.metn}"</span><ArrowRight size={19} /></Link>)}
    {!gorunen.length ? <Bos /> : <div className="p-ic"><div>
      {son && <section className="panel p-mer"><div className="p-son"><h2>{son.qisa}</h2><p>{son.no}, {fmtUzun(son.date)}</p></div><Merheleler a={son} metn={izah(son)} /><Link className="btn" to={'/portal/kabinet/' + son.id}>Müraciəti aç</Link></section>}
      <h2 className="p-h2">Son müraciətlər</h2><ul className="p-list">{gorunen.slice(0, 4).map(a => <Setir key={a.id} a={a} />)}</ul>{gorunen.length > 4 && <Link to="/portal/kabinet/muracietler" className="p-ham">Hamısına bax ({gorunen.length})</Link>}</div>
      <section><h2>Son bildirişlər</h2><Bildirisler l={bil.slice(0, 5)} /></section></div>}
  </Kabinet>
}

export function MyApps() {
  const { gorunen } = useStore(), [s, setS] = useState('Hamısı')
  const uygun = (f: string) => gorunen.filter(a => f === 'Hamısı' || (f === 'Cavab verilib') === (merhele(a) === 3))
  return <Kabinet basliq="Müraciətlərim" alt={`${gorunen.length} müraciət`}>
    {gorunen.length ? <><div className="p-fil" role="group" aria-label="Süzgəc">{['Hamısı', 'Baxılır', 'Cavab verilib'].map(f => <button key={f} aria-pressed={s === f} onClick={() => setS(f)}>{f} ({uygun(f).length})</button>)}</div><ul className="p-list">{uygun(s).map(a => <Setir key={a.id} a={a} />)}</ul></> : <Bos />}
  </Kabinet>
}

export function MyRequests() {
  const { sessiya, sorgular } = useStore(), menim = sorgular.filter(s => s.email === sessiya!.email)
  return <Kabinet basliq="Sorğular və qəbul"><div className="acts p-ara"><Link className="btn" to="/portal/sorgu">İnformasiya sorğusu göndər</Link><Link className="btn" to="/portal/qebul">Qəbula yazıl</Link></div>
    {menim.length ? <ul className="p-list">{menim.map(s => <li key={s.id}><div><span><b>{s.nov}</b><small>{s.nov === 'Qəbula yazılma' ? `${s.merkez}, ${fmt(s.gun!)}, saat ${s.saat}` : `${s.altnov}, ${fmt(s.tarix)}`}</small>{s.cavab && <p className="p-cvb">{s.cavab}</p>}</span><span className={'tag ' + (s.status === 'Gözləyir' ? 'mavi' : s.status === 'İmtina edilib' ? 'sari' : 'yasil')}>{s.status}</span></div></li>)}</ul> : <p className="hint">Hələ sorğunuz və ya qəbul yazılışınız yoxdur.</p>}
  </Kabinet>
}

export function Notifications() {
  const l = bildirisler(useStore().gorunen)
  return <Kabinet basliq="Bildirişlər">{l.length ? <Bildirisler l={l} /> : <p className="hint">Bildiriş yoxdur.</p>}</Kabinet>
}

export function MyProfile() {
  const { sessiya, personOf, profilYenile } = useStore(), p = personOf(sessiya!.personId!)
  const [tel, setTel] = useState(p.tel), [usul, setUsul] = useState(p.bildiris ?? ['E-poçt', 'SMS']), [err, setErr] = useState('')
  const yolla = (e: FormEvent) => { e.preventDefault(); const t = telTam(tel), x = telXeta(t); if (x) return setErr(x); profilYenile(t, usul) }
  return <Kabinet basliq="Profilim"><div className="p-pro">
    <section className="panel"><header><div><h2><BadgeCheck size={18} />Şəxsi məlumat</h2><p>Reyestrdən gətirilib və burada dəyişdirilmir</p></div></header><dl><dt>Soyadı, adı</dt><dd>{p.soyad} {p.ad}</dd><dt>Ata adı</dt><dd>{ataAdi(p) || '—'}</dd><dt>FİN</dt><dd>{p.fin}</dd><dt>Doğum tarixi</dt><dd>{fmt(p.dogum)}</dd><dt>Qeydiyyat ünvanı</dt><dd>{[p.rayon, p.unvan].filter(Boolean).join(', ')}</dd></dl></section>
    <form className="panel" onSubmit={yolla} noValidate><header><div><h2>Əlaqə və bildirişlər</h2><p>Hesab: {sessiya!.email}</p></div></header><div className="pad p-frm"><Field label="Mobil" req err={err}><TelInput value={tel} onChange={v => { setTel(v); setErr('') }} /></Field>
      <fieldset><legend>Bildirişləri necə alım?</legend>{['E-poçt', 'SMS'].map(u => <label className="chk sade" key={u}><input type="checkbox" checked={usul.includes(u)} disabled={usul.length === 1 && usul[0] === u} onChange={e => setUsul(e.target.checked ? [...usul, u] : usul.filter(x => x !== u))} />{u}</label>)}</fieldset><button className="btn primary">Yadda saxla</button></div></form>
  </div></Kabinet>
}

export function Track() {
  const { id } = useParams(), { gorunen, apps, personOf } = useStore()
  const a = gorunen.find(x => x.id === id)
  if (!a) return <div className="empty"><h2>Müraciət tapılmadı</h2><Link to="/portal/kabinet/muracietler">Müraciətlərimə qayıt</Link></div>
  const bagli = merhele(a) === 3, e = a.cavabId ? apps.find(x => x.id === a.cavabId)! : a, metn = e.cavab?.versiyalar.at(-1)?.metn
  return <div className="p-in p-sec p-izl"><Link to="/portal/kabinet/muracietler" className="back"><ArrowLeft size={16} />Müraciətlərim</Link><h1>{a.qisa}</h1><p className="hint">{a.no}, {fmtUzun(a.date)}</p>
    <section className="panel p-mer"><Merheleler a={a} metn={bagli && !metn ? 'Müraciətinizə baxılıb. Cavab sizə portal işə düşməzdən əvvəl göndərilib və burada saxlanılmayıb.' : izah(a)} /></section>
    {bagli && e.cavab && metn && <section className="panel"><header><h2>Rəsmi cavab</h2></header><Vereq a={e} c={e.cavab} p={personOf(e.personId)} apps={apps}><p className="v-metn">{metn}</p></Vereq>{e.cavab.files.length > 0 && <ul className="files pad">{e.cavab.files.map(f => <li key={f}><FileText size={16} />{f}</li>)}</ul>}</section>}
    <Yazisma a={a} men="Vətəndaş" />
    <section className="panel"><header><h2>Müraciətinizin mətni</h2></header><div className="metn"><p>{a.metn}</p>{a.files.length > 0 && <ul className="files">{a.files.map(f => <li key={f}><FileText size={16} />{f}</li>)}</ul>}</div></section>
  </div>
}
