import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Paperclip, Search, X } from 'lucide-react'
import { Field, Muddet, Panel } from '../components/ui'
import { Vereq } from '../components/Vereq'
import { VizaDialog } from '../components/Yonlendirme'
import { adSoyad, useStore } from '../store'
import { birlikde, bosluqlar, cavabGonder, cavabYoxla, GONDERME, NETICELER, SABLONLAR, yeniCavab } from '../cavab'
import { gozleyen } from '../routing'
import { HUQUQLAR } from '../data/huquq'
import type { App, Cavab } from '../data/types'
import { fmt, fold } from '../util'

export default function Reply() {
  const { id } = useParams()
  const { apps, user } = useStore()
  const a = apps.find(x => x.id === id)
  if (!a) return <div className="empty"><h2>Müraciət tapılmadı</h2><Link to="/muracietler">Siyahıya qayıt</Link></div>
  if (a.status !== 'İcradadır' || !gozleyen(a, user).some(y => y.tip === 'İcra üçün'))
    return <div className="empty"><h2>Cavabı yalnız əsas icraçı yaza bilər</h2><p>{a.status === 'İcradadır' ? `Bu müraciətin əsas icraçısı: ${a.icraci}` : `Müraciətin hazırkı statusu: ${a.status}`}</p><Link className="btn" to={'/muracietler/' + a.id}>Müraciətə qayıt</Link></div>
  return <Yaz key={a.id} a={a} />
}

function Yaz({ a }: { a: App }) {
  const { apps, personOf, appsOf, user, cavabYaz, axin } = useStore()
  const nav = useNavigate(), ta = useRef<HTMLTextAreaElement>(null), bas = useRef<HTMLDivElement>(null)
  const p = personOf(a.personId), c = a.cavab ?? yeniCavab(a, p, user)
  const [err, setErr] = useState<Record<string, string>>({}), [viza, setViza] = useState(false), [q, setQ] = useState(''), [evez, setEvez] = useState('')
  const set = (x: Partial<Cavab>) => { cavabYaz(a.id, { ...c, ...x }); setErr(e => { const n = { ...e }; Object.keys(x).forEach(k => delete n[k]); return n }) }
  useEffect(() => { const t = ta.current; if (t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 4 + 'px' } }, [c.metn])

  const sablon = (ad: string) => { const s = SABLONLAR.find(x => x.ad === ad)!; set({ sablon: ad, metn: s.metn(a), netice: s.netice }); setEvez('') }
  const novbeti = () => { const t = ta.current, b = bosluqlar(c.metn)[0]; if (t && b) { const i = c.metn.indexOf(b); t.focus(); t.setSelectionRange(i, i + b.length) } }
  const diger = birlikde(a, apps), secili = (id: string) => c.hamcinin.find(h => h.appId === id)
  const evvelki = appsOf(p.id).filter(x => x.status === 'İcra olunub' && x.topicId === a.topicId && (x.cavab || x.cavabId)).slice(0, 3)
  const komek = a.yon.filter(y => y.tip === 'Müştərək icra üçün' && y.hal === 'Gözləyir').map(y => y.kime)
  const qayidan = a.yon.filter(y => y.sebeb).at(-1), bos = bosluqlar(c.metn)
  const gonder = () => {
    // Qaralamadan sonra vəziyyəti dəyişmiş müraciətlər çıxarılır
    const hamcinin = c.hamcinin.filter(h => diger.some(x => x.id === h.appId)), yeni = { ...c, hamcinin }
    cavabYaz(a.id, yeni)
    const n = cavabYoxla(a, yeni, p); setErr(n)
    if (Object.keys(n).length) return setTimeout(() => bas.current?.querySelector<HTMLElement>('.xeta')?.scrollIntoView({ block: 'center' }))
    setViza(true)
  }
  const tapilan = HUQUQLAR.filter(h => !c.kateqoriyalar.includes(h) && fold(h).includes(fold(q.trim())))

  return <div ref={bas}>
    <Link to={'/muracietler/' + a.id} className="back"><ArrowLeft size={16} />{a.no}</Link>
    <div className="head"><div><h1>Cavab yaz</h1><p className="meta"><span>{adSoyad(p)}: {a.qisa}</span><Muddet a={a} /></p></div>
      <div className="acts"><span className="hint">Qaralama avtomatik saxlanılır</span><button className="btn primary" onClick={gonder}>Vizaya göndər</button></div></div>
    {qayidan && <div className="note oxra"><b>Düzəliş tələb olunur ({qayidan.kime}):</b> {qayidan.sebeb}</div>}
    {komek.length > 0 && <div className="note mavi mb">Müştərək icraçı hələ öz hissəsini tamamlamayıb: {komek.join(', ')}</div>}
    <div className="g21">
      <div className="stack">
        <section className="panel"><div className="sabl"><span>Şablon</span>{SABLONLAR.map(s => <button key={s.ad} type="button" aria-pressed={c.sablon === s.ad} onClick={() => c.metn.trim() && c.metn !== SABLONLAR.find(x => x.ad === c.sablon)?.metn(a) ? setEvez(s.ad) : sablon(s.ad)}>{s.ad}</button>)}</div>
          {evez && <div className="note sari evz"><span>Yazdığınız mətn "{evez}" şablonu ilə əvəz olunsun?</span><button className="btn small" onClick={() => sablon(evez)}>Əvəz et</button><button className="btn small" onClick={() => setEvez('')}>Saxla</button></div>}
          <Vereq a={a} c={c} p={p} apps={apps}><textarea ref={ta} className="v-yaz" aria-label="Cavabın mətni" aria-invalid={!!err.metn} rows={9} value={c.metn} placeholder="Şablon seçin və ya mətni yazın" onChange={e => set({ metn: e.target.value })} /></Vereq>
          {err.metn ? <p className="yerr pad xeta" role="alert">{err.metn}</p> : null}
          {bos.length > 0 && <div className="pad row"><button className="btn small" onClick={novbeti}>Doldurulmamış yerə keç ({bos.length})</button></div>}
        </section>
        <Panel title="Müraciətin mətni" sub={`${a.no}, ${fmt(a.date)}`}><div className="metn"><p>{a.metn}</p></div></Panel>
      </div>
      <div className="stack">
        <Panel title="Nəticə" sub="Hesabatlar və illik məruzə bu məlumatdan hazırlanır"><div className="pad">
          <div className={err.netice ? 'xeta' : ''}><Field label="Nəticə" req err={err.netice}><select value={c.netice} onChange={e => set({ netice: e.target.value })}><option value="">Seçin</option>{NETICELER.map(n => <option key={n}>{n}</option>)}</select></Field></div>
          {a.nov === 'Şikayət' && <><div className={'field' + (err.kateqoriyalar ? ' err xeta' : '')}><span>Şikayətin hüquqi kateqoriyası<b> *</b></span>
            {c.kateqoriyalar.length > 0 && <ul className="secl">{c.kateqoriyalar.map(k => <li key={k}>{k}<button className="ic" aria-label={k + ' sil'} onClick={() => set({ kateqoriyalar: c.kateqoriyalar.filter(x => x !== k) })}><X size={14} /></button></li>)}</ul>}
            <div className="kat"><div className="kat-q"><Search size={15} /><input aria-label="Hüquqi kateqoriya axtar" placeholder={`${HUQUQLAR.length} kateqoriyada axtar`} value={q} onChange={e => setQ(e.target.value)} /></div>
              <ul>{tapilan.map(h => <li key={h}><button type="button" onClick={() => { set({ kateqoriyalar: [...c.kateqoriyalar, h] }); setQ('') }}>{h}</button></li>)}{!tapilan.length && <li className="hint">Tapılmadı</li>}</ul></div>
            {err.kateqoriyalar && <em role="alert">{err.kateqoriyalar}</em>}</div>
            <div className={err.subyekt ? 'xeta' : ''}><Field label="Şikayət olunan subyekt" req err={err.subyekt}><input value={c.subyekt} onChange={e => set({ subyekt: e.target.value })} /></Field></div></>}
          <label className="chk sade"><input type="checkbox" checked={c.meslehet} onChange={e => set({ meslehet: e.target.checked })} />Hüquqi məsləhət verilib</label>
          <label className="chk sade"><input type="checkbox" checked={c.meruze} onChange={e => set({ meruze: e.target.checked })} />İllik məruzəyə daxil edilsin</label></div></Panel>
        {diger.length > 0 && <Panel title="Bu cavabla birlikdə bağla" sub="Vətəndaşın sizdə olan digər açıq müraciətləri. Hər birinin nəticəsi ayrıca yazılır."><div className={'pad' + (err.hamcinin ? ' xeta' : '')}>
          {diger.map(x => { const s = secili(x.id); return <div key={x.id} className={'brl' + (s ? ' on' : '')}><label><input type="checkbox" checked={!!s} onChange={e => set({ hamcinin: e.target.checked ? [...c.hamcinin, { appId: x.id, netice: c.netice }] : c.hamcinin.filter(h => h.appId !== x.id) })} /><span><b>{x.qisa}</b>{x.no}, {fmt(x.date)}{x.topicId !== a.topicId && ', başqa mövzu'}</span></label>
            {s && <select aria-label={x.no + ' üçün nəticə'} value={s.netice} onChange={e => set({ hamcinin: c.hamcinin.map(h => h.appId === x.id ? { ...h, netice: e.target.value } : h) })}><option value="">Nəticəni seçin</option>{NETICELER.map(n => <option key={n}>{n}</option>)}</select>}</div> })}
          {err.hamcinin && <p className="yerr" role="alert">{err.hamcinin}</p>}</div></Panel>}
        <Panel title="Göndərilmə"><div className="pad">
          <div className={err.usul ? 'xeta' : ''}><Field label="Göndərilmə forması" req err={err.usul}><select value={c.usul} onChange={e => set({ usul: e.target.value })}>{GONDERME.map(g => <option key={g}>{g}</option>)}</select></Field></div>
          <div className="field"><span>Əlavələr</span><label className="drop"><Paperclip size={17} />Fayl seçin<input type="file" multiple aria-label="Əlavə fayllar" onChange={e => { const l = [...(e.target.files ?? [])].map(f => f.name); set({ files: [...new Set([...c.files, ...l])] }); e.target.value = '' }} /></label></div>
          {c.files.length > 0 && <ul className="files">{c.files.map(f => <li key={f}>{f}<button className="ic" aria-label={f + ' faylını sil'} onClick={() => set({ files: c.files.filter(y => y !== f) })}><X size={15} /></button></li>)}</ul>}</div></Panel>
        {evvelki.length > 0 && <Panel title="Əvvəlki cavablar" sub="Eyni vətəndaş, eyni mövzu"><ul className="tec">{evvelki.map(x => { const e = x.cavabId ? apps.find(y => y.id === x.cavabId) : x; return <li key={x.id}><Link to={'/muracietler/' + x.id}>{x.no}</Link><div><span>{x.cavabId ? e?.cavab?.hamcinin.find(h => h.appId === x.id)?.netice : x.cavab?.netice}</span><span>{fmt(e!.cavab!.tarix)}</span></div></li> })}</ul></Panel>}
      </div>
    </div>
    {viza && <VizaDialog a={a} kim={user} onClose={() => setViza(false)} onSend={d => { axin(a.id, x => cavabGonder(x, d, user), 'Cavab vizaya göndərildi'); nav('/muracietler/' + a.id) }} />}
  </div>
}
