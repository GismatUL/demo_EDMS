import { useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, BadgeCheck, LoaderCircle, Paperclip, Search, X } from 'lucide-react'
import { ElaqeTag, Field, MuracietIzi, Panel, StatusTag } from '../components/ui'
import { adSoyad, meseleler, tekrar, useStore } from '../store'
import { finSorgusu, sexsGetir } from '../api/client'
import { TEST_USER } from '../data/testUser'
import { YonForm } from '../components/Yonlendirme'
import { bosDraft, yoxla } from '../routing'
import { NOVLER, QRUPLAR, RAHBARLER, RAYONLAR, TOPICS, USULLAR } from '../data/refs'
import type { Elaqe, Nov, Person } from '../data/types'
import { EMAIL_RE, FIN_RE, fmt, fold, TODAY } from '../util'
import { TelInput } from '../components/TelInput'
import { telFmt, telTam, telXeta } from '../tel'

const BOS = { ad: '', soyad: '', ata: '', cins: '', dogum: '', rayon: '', unvan: '', tel: '', email: '' }
type P = typeof BOS

export default function NewApp() {
  const { people, appsOf, register, user } = useStore()
  const nav = useNavigate()
  const [fin, setFin] = useState(''), [finYox, setFinYox] = useState(false)
  const [axtaris, setAxtaris] = useState<'bos' | 'yuk' | 'tapildi' | 'yoxdur'>('bos')
  const [found, setFound] = useState<Person | null>(null)
  const [p, setP] = useState<P>(BOS)
  const [f, setF] = useState({ date: TODAY, nov: '', usul: '', kime: '', topic: '', sub: '', subyekt: '', qisa: '', metn: '', huquqi: 'AR Vətəndaşı', temsil: 'Müraciətçi', kimBare: 'Özü', qrup: '' })
  const [yon, setYon] = useState(bosDraft()), [yonEl, setYonEl] = useState(false)
  const [files, setFiles] = useState<string[]>([])
  const [link, setLink] = useState<{ e: Elaqe; id: string | null }>({ e: 'İlkin', id: null })
  const [err, setErr] = useState<Record<string, string>>({})
  const req = useRef(0), form = useRef<HTMLFormElement>(null)
  const up = (k: keyof P, v: string) => { setP(x => ({ ...x, [k]: v })); setErr(e => ({ ...e, [k]: '' })) }
  const uf = (k: keyof typeof f, v: string) => { setF(x => ({ ...x, [k]: v, ...(k === 'topic' ? { sub: '' } : {}) })); if (k === 'kime' && !yonEl) setYon(y => ({ ...y, setirler: v && v !== user ? [{ kime: v, tip: 'Baxılma üçün' }] : [] })); setErr(e => ({ ...e, [k]: '' })) }

  const existing = found && people.some(x => x.id === found.id) ? found : null
  const evvelki = existing ? appsOf(existing.id) : []
  // FİN olmadan: ad-soyad, telefon və ya e-poçt üzrə mümkün uyğunluq
  const ehtimal = !existing ? people.filter(x => (p.tel && x.tel === p.tel) || (p.email && fold(x.email) === fold(p.email)) || (p.ad.length > 1 && p.soyad.length > 1 && fold(x.ad) === fold(p.ad) && fold(x.soyad) === fold(p.soyad))).slice(0, 3) : []

  const doldur = (x: Person) => { setFound(x); setFin(x.fin ?? ''); setFinYox(!x.fin); setAxtaris(x.fin ? 'tapildi' : 'bos'); setP({ ad: x.ad, soyad: x.soyad, ata: x.ata, cins: x.cins, dogum: x.dogum, rayon: x.rayon, unvan: x.unvan, tel: x.tel, email: x.email }); setErr({}); setLink({ e: 'İlkin', id: null }) }
  const sifirla = () => { req.current++; if (found) { setFound(null); setP(BOS); setLink({ e: 'İlkin', id: null }) } setAxtaris('bos') }
  const axtar = async () => {
    if (!FIN_RE.test(fin)) return setErr(e => ({ ...e, fin: 'FİN 7 simvoldan ibarət olmalıdır, I və O hərfləri işlədilmir' }))
    const n = ++req.current; setAxtaris('yuk'); setErr(e => ({ ...e, fin: '' }))
    const r = await sexsGetir(finSorgusu(fin))
    if (n !== req.current) return
    const x = people.find(y => y.fin === fin) ?? r
    x ? doldur(x) : setAxtaris('yoxdur')
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const n: Record<string, string> = {}
    if (!finYox && !FIN_RE.test(fin)) n.fin = 'FİN-i daxil edin və ya "FİN təqdim edilməyib" seçin'
    if (!p.ad.trim()) n.ad = 'Adı daxil edin'
    if (!p.soyad.trim()) n.soyad = 'Soyadı daxil edin'
    if (!p.cins) n.cins = 'Cinsi seçin'
    const tel = telTam(p.tel)
    if (tel && telXeta(tel)) n.tel = telXeta(tel)
    if (p.email && !EMAIL_RE.test(p.email)) n.email = 'E-poçt ünvanını düzgün daxil edin'
    if (finYox && !p.tel && !p.email) n.tel = 'FİN sorğusu üçün telefon və ya e-poçt lazımdır'
    if (!f.date) n.date = 'Tarixi daxil edin'
    if (!f.nov) n.nov = 'Müraciətin növünü seçin'
    if (!f.usul) n.usul = 'Müraciət üsulunu seçin'
    if (!f.kime) n.kime = 'Kimə ünvanlandığını seçin'
    if (!f.topic) n.topic = 'Mövzunu seçin'
    if (!f.sub) n.sub = 'Alt mövzunu seçin'
    if (!f.qisa.trim()) n.qisa = 'Qısa məzmunu daxil edin'
    if (!files.length) n.files = 'Əsas sənədi əlavə edin'
    const ye = yon.setirler.length ? yoxla(yon, '') : ''
    if (ye) n.yon = ye
    setErr(n)
    if (Object.keys(n).length) { setTimeout(() => form.current?.querySelector<HTMLElement>('.field.err input, .field.err select, .field.err textarea')?.focus()); return }
    // FİN reyestrdə axtarılmasa da, bazadakı eyni FİN-li şəxs ikinci dəfə yaradılmır
    const mov = existing ?? (!finYox ? people.find(x => x.fin === fin) : undefined)
    const kisi: Person = { ...p, tel, cins: p.cins as Person['cins'], id: mov?.id ?? 'n' + Date.now(), fin: finYox ? null : fin, verified: found?.verified ?? false }
    const a = register({ nov: f.nov as Nov, usul: f.usul, topicId: Number(f.topic), sub: f.sub, subyekt: f.subyekt, qisa: f.qisa.trim(), metn: f.metn || f.qisa, files, elaqe: link.e, esasId: link.id, yon, date: f.date }, kisi, 'Müraciət qeydiyyata alındı')
    nav('/muracietler/' + a.id)
  }
  const kilid = !!found?.verified
  const inp = (k: keyof P, label: string, o: { req?: boolean; type?: string; ph?: string; lock?: boolean } = {}) => <Field label={label} req={o.req} err={err[k]}><input type={o.type ?? 'text'} value={p[k]} placeholder={o.ph} readOnly={o.lock && kilid && !!p[k]} onChange={e => up(k, e.target.value)} /></Field>
  const sel = (k: keyof typeof f, label: string, opts: readonly string[], r = false, bos = 'Seçin') => <Field label={label} req={r} err={err[k]}><select value={f[k]} onChange={e => uf(k, e.target.value)}><option value="">{bos}</option>{opts.map(o => <option key={o}>{o}</option>)}</select></Field>

  return <form ref={form} onSubmit={submit} noValidate>
    <Link to="/muracietler" className="back"><ArrowLeft size={16} />Vətəndaş müraciətləri</Link>
    <div className="head"><div><h1>Yeni müraciət</h1><p>Nömrə qeydiyyat anında verilir</p></div><div className="acts"><Link className="btn" to="/muracietler">Ləğv et</Link><button className="btn primary">Qeydiyyata al</button></div></div>
    <div className="g21"><div className="stack">
      <Panel title="Müraciət edən">
        <div className="finbox"><Field label="FİN" req={!finYox} err={err.fin} hint={`Nümunə üçün: 5NMN001 (20 müraciəti var), 5NMN777 (yeni şəxs), ${TEST_USER.fin} (test istifadəçi)`}>
          <span className="finrow"><input value={fin} maxLength={7} disabled={finYox} autoComplete="off" spellCheck={false} placeholder="7 simvol" onChange={e => { sifirla(); setFin(e.target.value.replace(/[iıİ]/g, 'I').toUpperCase().replace(/[^A-Z0-9]/g, '')); setErr(x => ({ ...x, fin: '' })) }} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); axtar() } }} />
            <button type="button" className="btn dark" disabled={finYox || axtaris === 'yuk'} onClick={axtar}>{axtaris === 'yuk' ? <LoaderCircle size={17} className="spin" /> : <Search size={17} />}Reyestrdə axtar</button></span></Field>
          <label className="chk"><input type="checkbox" checked={finYox} onChange={e => { sifirla(); if (e.target.checked) setYon(y => ({ ...y, setirler: y.setirler.filter(s => s.tip === 'Baxılma üçün' || s.tip === 'Məlumat üçün') })); setFinYox(e.target.checked); setFin(''); setErr(x => ({ ...x, fin: '' })) }} />FİN təqdim edilməyib</label></div>
        <div aria-live="polite">{axtaris === 'tapildi' && <div className="note yasil"><BadgeCheck size={17} /><span><b>Məlumat reyestrdən gətirildi.</b> {existing ? 'Bu şəxs sistemdə artıq qeydiyyatdadır, ikinci qeyd yaradılmır.' : 'Şəxs sistemdə ilk dəfə qeydiyyata alınır.'}</span></div>}
          {axtaris === 'yoxdur' && <div className="note sari"><b>Bu FİN üzrə məlumat tapılmadı.</b> Kodu yoxlayın və ya məlumatı əl ilə daxil edin. Qeyd təsdiqlənməmiş sayılacaq.</div>}
          {finYox && <div className="note sari">Müraciət nömrə alır və "FİN gözlənilir" statusunda qalır. Vətəndaşdan FİN soruşulur.</div>}</div>
        <div className="form">{inp('soyad', 'Soyadı', { req: true, lock: true })}{inp('ad', 'Adı', { req: true, lock: true })}{inp('ata', 'Ata adı', { lock: true })}
          <Field label="Cinsi" req err={err.cins}><select value={p.cins} disabled={kilid} onChange={e => up('cins', e.target.value)}><option value="">Seçin</option><option>Kişi</option><option>Qadın</option></select></Field>
          {inp('dogum', 'Doğum tarixi', { type: 'date', lock: true })}<Field label="Rayon/şəhər"><select value={p.rayon} onChange={e => up('rayon', e.target.value)}><option value="">Seçin</option>{RAYONLAR.map(r => <option key={r}>{r}</option>)}</select></Field>
          {inp('unvan', 'Ünvan')}<Field label="Mobil" err={err.tel}><TelInput value={p.tel} onChange={v => up('tel', v)} /></Field>{inp('email', 'Şəxsi e-poçt')}</div>
        <details><summary>Əlavə məlumatlar</summary><div className="form">{sel('huquqi', 'Hüquqi statusu', ['AR Vətəndaşı', 'Əcnəbi və ya vətəndaşlığı olmayan'])}{sel('temsil', 'Təmsilçi', ['Müraciətçi', 'Nümayəndə', 'Vəkil'])}{sel('kimBare', 'Barəsində müraciət olunan şəxs', ['Özü', 'Övladı', 'Həyat yoldaşı', 'Atası', 'Anası', 'Qardaşı', 'Bacısı', 'Digər'])}{sel('qrup', 'Əhali qrupu', QRUPLAR)}</div></details>
      </Panel>
      <Panel title="Müraciət"><div className="form">
        <Field label="Qeydiyyat tarixi" req err={err.date}><input type="date" max={TODAY} value={f.date} onChange={e => uf('date', e.target.value)} /></Field>{sel('nov', 'Müraciətin növü', NOVLER, true)}{sel('usul', 'Müraciət üsulu', USULLAR, true)}
        <Field label="Mövzu" req err={err.topic}><select value={f.topic} onChange={e => uf('topic', e.target.value)}><option value="">Seçin</option>{TOPICS.map(t => <option key={t.id} value={t.id}>{t.ad}</option>)}</select></Field>
        <Field label="Alt mövzu" req err={err.sub}><select value={f.sub} disabled={!f.topic} onChange={e => uf('sub', e.target.value)}><option value="">{f.topic ? 'Seçin' : 'Əvvəlcə mövzunu seçin'}</option>{TOPICS.find(t => String(t.id) === f.topic)?.subs.map(o => <option key={o}>{o}</option>)}</select></Field>
        {sel('kime', 'Kimə ünvanlanıb', RAHBARLER, true)}
        <Field label="Şikayət olunan subyekt" wide><input value={f.subyekt} onChange={e => uf('subyekt', e.target.value)} /></Field>
        <Field label="Qısa məzmun" req wide err={err.qisa}><input value={f.qisa} maxLength={200} onChange={e => uf('qisa', e.target.value)} /></Field>
        <Field label="Müraciətin mətni" wide><textarea rows={5} value={f.metn} onChange={e => uf('metn', e.target.value)} /></Field>
        <Field label="Əsas sənəd və əlavələr" req wide err={err.files}><span className="drop"><Paperclip size={17} />Fayl seçin<input type="file" multiple onChange={e => { const l = [...(e.target.files ?? [])].map(x => x.name); setFiles(x => [...new Set([...x, ...l])]); setErr(x => ({ ...x, files: '' })); e.target.value = '' }} /></span></Field>
        {files.length > 0 && <ul className="files wide">{files.map(x => <li key={x}>{x}<button type="button" className="ic" aria-label={x + ' faylını sil'} onClick={() => setFiles(l => l.filter(y => y !== x))}><X size={15} /></button></li>)}</ul>}
      </div></Panel>
      <Panel title="Yönləndirmə" sub="Ünvanlanan rəhbər avtomatik əlavə olunur. Boş saxlasanız, müraciət sonra göndərilə bilər."><div className="pad"><YonForm d={yon} set={d => { setYonEl(true); setYon(d); setErr(x => ({ ...x, yon: '' })) }} kim={user} tipler={finYox ? ['Baxılma üçün', 'Məlumat üçün'] : ['Baxılma üçün', 'İcra üçün', 'Müştərək icra üçün', 'Məlumat üçün']} />{err.yon && <p className="yerr" role="alert">{err.yon}</p>}</div></Panel>
    </div>
      <div className="stack sticky"><Panel title="Əvvəlki müraciətlər" sub={existing ? `${adSoyad(existing)}: ${evvelki.length} müraciət, ${meseleler(evvelki).length} məsələ` : 'Vətəndaş müəyyənləşdikdə burada görünəcək'}>
        {existing ? <><MuracietIzi apps={evvelki} /><div className="pad"><p className="hint">Müraciət əvvəlki məsələyə aiddirsə, onu seçin:</p>
          <div className="radios">{meseleler(evvelki).map(l => { const b = l.find(x => !tekrar(x)) ?? l.at(-1)!; return <label key={b.id} className={link.id === b.id ? 'on' : ''}><input type="radio" name="l" checked={link.id === b.id} onChange={() => { setLink({ e: 'Təkrar', id: b.id }); setF(x => ({ ...x, topic: String(b.topicId), sub: b.sub, subyekt: b.subyekt, qisa: x.qisa || b.qisa })); setErr(x => ({ ...x, topic: '', sub: '', qisa: '' })) }} /><span><b>{b.qisa}</b>{l.length} müraciət, sonuncusu {fmt(l[0].date)} <StatusTag s={l[0].status} /></span></label> })}
            <label className={link.id ? '' : 'on'}><input type="radio" name="l" checked={!link.id} onChange={() => setLink({ e: 'İlkin', id: null })} /><span><b>Yeni məsələdir</b>İlkin müraciət kimi qeydiyyata alınır</span></label></div>
          {link.id && <label className="field"><span>Əlaqənin növü</span><select value={link.e} onChange={e => setLink(l => ({ ...l, e: e.target.value as Elaqe }))}><option>Təkrar</option><option>Dublikat</option><option>Əlaqəli</option></select></label>}</div></>
          : ehtimal.length ? <div className="pad"><p className="hint">Oxşar şəxslər tapıldı. Eyni adamdırsa, seçin:</p>{ehtimal.map(x => <button type="button" key={x.id} className="cand" onClick={() => doldur(x)}><b>{adSoyad(x)}</b><span>{x.fin ?? 'FİN yoxdur'}, {x.rayon}, {x.tel && telFmt(x.tel) + ', '} {appsOf(x.id).length} müraciət</span><ElaqeTag a={appsOf(x.id)[0]} /></button>)}</div>
            : <div className="empty sm"><p>{axtaris === 'tapildi' ? 'Bu şəxsin əvvəlki müraciəti yoxdur.' : 'FİN, telefon, e-poçt və ya ad-soyad üzrə yoxlanılır.'}</p></div>}
      </Panel></div>
    </div>
  </form>
}
