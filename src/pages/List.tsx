import { Fragment, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, Download, List as Siyahi, SlidersHorizontal, Search, Users, X } from 'lucide-react'
import { ElaqeTag, FinTag, Muddet, MuracietIzi, PersonLine, StatusTag } from '../components/ui'
import { aciq, adSoyad, gecikib, meseleler, qalan, tekrar, tezlikle, useStore } from '../store'
import { ICRACILAR, NOVLER, RAYONLAR, STATUSLAR, topicAd, TOPICS, USULLAR } from '../data/refs'
import type { App } from '../data/types'
import { addDays, fmt, fold, TODAY } from '../util'
import { TEL_RE, telTam, telYaz } from '../tel'

const GORUNUS: [string, string, (a: App) => boolean][] = [
  ['', 'Hamısı', () => true],
  ['tekrar', 'Təkrar və dublikat', tekrar],
  ['gecikmis', 'Gecikmiş', gecikib],
  ['tezlikle', 'Müddəti bitir', tezlikle],
  ['baxilma', 'Baxılmadadır', a => a.status === 'Baxılmadadır'],
  ['nezaret', 'Nəzarətdə', a => aciq(a) && a.nezaret],
  ['icracisiz', 'İcraçısız', a => aciq(a) && !a.icraci && a.status !== 'FİN gözlənilir'],
  ['fin', 'FİN gözlənilir', a => a.status === 'FİN gözlənilir'],
]
const FILTRLER = ['q', 'movzu', 'status', 'nov', 'usul', 'rayon', 'icraci', 'dovr', 'dan', 'dek'] as const
const SAY = 20

export default function List() {
  const { apps, personOf, appsOf } = useStore()
  const [sp, setSp] = useSearchParams()
  const nav = useNavigate()
  const [aciqlar, setAciqlar] = useState<string[]>([])
  const [fAc, setFAc] = useState(false)
  const g = (k: string) => sp.get(k) ?? ''
  const set = (k: string, v: string) => setSp(p => { const n = new URLSearchParams(p); v ? n.set(k, v) : n.delete(k); if (k !== 'seh') n.delete('seh'); return n }, { replace: true })
  const qrup = g('qrup') === '1'
  const [sk, sd] = (g('sira') || 'tarix-d').split('-')

  const filtered = useMemo(() => {
    const yaz = g('q').trim(), nomre = /^[+\d\s()-]+$/.test(yaz) ? telTam(telYaz(yaz)) : ''
    // Telefon istənilən yazılışda axtarılır: +994 50…, 050 111 22 33
    const q = TEL_RE.test(nomre) ? nomre : fold(g('q')), dan = g('dan') || (g('dovr') ? addDays(TODAY, 1 - Number(g('dovr'))) : '')
    return apps.filter(a => {
      const p = personOf(a.personId)
      return (!g('movzu') || a.topicId === Number(g('movzu'))) && (!g('status') || a.status === g('status')) && (!g('nov') || a.nov === g('nov'))
        && (!g('usul') || a.usul === g('usul')) && (!g('rayon') || p.rayon === g('rayon')) && (!g('icraci') || a.icraci === g('icraci'))
        && (!dan || a.date >= dan) && (!g('dek') || a.date <= g('dek'))
        && (!q || q.split(/\s+/).every(w => fold([p.soyad, p.ad, p.ata, p.fin, p.tel, p.email, a.no, a.qisa, a.subyekt].join(' ')).includes(w)))
    })
  }, [apps, sp, personOf])
  const rows = useMemo(() => {
    const key: Record<string, (a: App) => string | number> = { tarix: a => a.date + a.id, ad: a => adSoyad(personOf(a.personId)), muddet: a => aciq(a) ? qalan(a) : 1e6 }
    const k = key[sk] ?? key.tarix
    return filtered.filter(GORUNUS.find(x => x[0] === g('gorunus'))?.[2] ?? (() => true)).sort((a, b) => {
      const x = k(a), y = k(b), c = typeof x === 'number' ? x - (y as number) : x.localeCompare(y as string, 'az'); return sd === 'd' ? -c : c
    })
  }, [filtered, sp, personOf])
  const groups = useMemo(() => { const m = new Map<string, App[]>(); rows.forEach(a => m.set(a.personId, [...(m.get(a.personId) ?? []), a])); return [...m].sort((a, b) => b[1].length - a[1].length) }, [rows])

  const total = qrup ? groups.length : rows.length, pages = Math.max(1, Math.ceil(total / SAY)), pg = Math.min(pages, Number(g('seh')) || 1)
  const dilim = <T,>(l: T[]) => l.slice((pg - 1) * SAY, pg * SAY)
  const secilen = FILTRLER.filter(k => k !== 'q' && g(k)).length
  const varFiltr = FILTRLER.some(k => g(k))
  const temizle = () => setSp(p => { const n = new URLSearchParams(p); FILTRLER.forEach(k => n.delete(k)); n.delete('seh'); return n })
  const sel = (k: string, label: string, opts: readonly (string | [string, string])[]) =>
    <select aria-label={label} value={g(k)} onChange={e => set(k, e.target.value)} className={g(k) ? 'on' : ''}><option value="">{label}</option>
      {opts.map(o => typeof o === 'string' ? <option key={o}>{o}</option> : <option key={o[0]} value={o[0]}>{o[1]}</option>)}</select>
  const Th = ({ k, children }: { k: string; children: string }) => <th aria-sort={sk === k ? (sd === 'd' ? 'descending' : 'ascending') : 'none'}>
    <button onClick={() => set('sira', `${k}-${sk === k && sd === 'a' ? 'd' : 'a'}`)}>{children}{sk === k && (sd === 'd' ? <ArrowDown size={13} /> : <ArrowUp size={13} />)}</button></th>
  const csv = () => {
    const c = (v: string) => `"${(/^[=+\-@]/.test(v) ? "'" + v : v).replace(/"/g, '""')}"`
    const t = [['Qeydiyyat nömrəsi', 'Tarix', 'Müraciət edən', 'FİN', 'Məzmun', 'Mövzu', 'Üsul', 'Status', 'Əlaqə', 'İcraçı', 'Son icra müddəti'],
      ...rows.map(a => { const p = personOf(a.personId); return [a.no, fmt(a.date), adSoyad(p), p.fin ?? '', a.qisa, topicAd(a.topicId), a.usul, a.status, a.elaqe, a.icraci, fmt(a.due)] })]
    const u = URL.createObjectURL(new Blob(['\ufeff' + t.map(r => r.map(c).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' }))
    Object.assign(document.createElement('a'), { href: u, download: `muracietler-${TODAY}.csv` }).click(); setTimeout(() => URL.revokeObjectURL(u), 1000)
  }

  return <>
    <div className="head"><div><h1>Vətəndaş müraciətləri</h1><p>{rows.length} müraciət, {groups.length} vətəndaş</p></div>
      <div className="acts"><div className="seg" role="group" aria-label="Görünüş">
        <button aria-pressed={!qrup} onClick={() => set('qrup', '')}><Siyahi size={16} />Siyahı</button><button aria-pressed={qrup} onClick={() => set('qrup', '1')}><Users size={16} />Vətəndaş üzrə</button></div>
        <button className="btn" onClick={csv} disabled={!rows.length}><Download size={16} />Excel üçün CSV</button></div></div>
    <div className="tabs">{GORUNUS.map(([k, ad, f]) => <button key={k} aria-pressed={g('gorunus') === k} onClick={() => set('gorunus', k)}>{ad}<span>{filtered.filter(f).length}</span></button>)}</div>
    <div className={'filters' + (fAc ? ' ac' : '')}>
      <div className="fs"><Search size={16} /><input aria-label="Siyahıda axtarış" placeholder="Ad, FİN, nömrə, məzmun" value={g('q')} onChange={e => set('q', e.target.value)} /></div>
      <button type="button" className="btn m-fil" aria-expanded={fAc} onClick={() => setFAc(!fAc)}><SlidersHorizontal size={16} />Filtrlər{secilen > 0 && ` (${secilen})`}</button>
      {!qrup && <select className="m-sira" aria-label="Sıralama" value={`${sk}-${sd}`} onChange={e => set('sira', e.target.value)}>{[['tarix-d', 'Əvvəlcə yenilər'], ['tarix-a', 'Əvvəlcə köhnələr'], ['ad-a', 'Ada görə, A–Z'], ['ad-d', 'Ada görə, Z–A'], ['muddet-a', 'Müddəti yaxın olanlar'], ['muddet-d', 'Müddəti uzaq olanlar']].map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>}
      {sel('movzu', 'Mövzu', TOPICS.map(t => [String(t.id), t.ad]))}{sel('status', 'Status', STATUSLAR)}{sel('nov', 'Növ', NOVLER)}{sel('usul', 'Üsul', USULLAR)}{sel('rayon', 'Rayon/şəhər', RAYONLAR)}{sel('icraci', 'İcraçı', ICRACILAR)}
      {sel('dovr', 'Dövr', [['7', 'Son 7 gün'], ['30', 'Son 30 gün'], ['90', 'Son 90 gün']])}
      <span className="dates"><input type="date" aria-label="Tarixdən" value={g('dan')} onChange={e => set('dan', e.target.value)} />–<input type="date" aria-label="Tarixədək" value={g('dek')} onChange={e => set('dek', e.target.value)} /></span>
      {varFiltr && <button className="btn link" onClick={temizle}><X size={15} />Təmizlə</button>}
    </div>
    <div className="panel tbl"><div className="scroll">
      {!total ? <div className="empty"><h2>Bu şərtlərə uyğun müraciət yoxdur</h2><p>Filtrləri azaldın və ya başqa görünüş seçin.</p>{varFiltr && <button className="btn" onClick={temizle}>Filtrləri təmizlə</button>}</div>
        : qrup ? <table className="kl kl-qr"><thead><tr><th /><th>Vətəndaş</th><th>FİN</th><th className="r">Müraciət</th><th className="r">Məsələ</th><th className="r">Açıq</th><th>Son müraciət</th></tr></thead><tbody>
          {dilim(groups).map(([pid, l]) => {
            const p = personOf(pid), o = aciqlar.includes(pid), hamisi = appsOf(pid)
            return <Fragment key={pid}><tr className="click" onClick={() => setAciqlar(x => o ? x.filter(i => i !== pid) : [...x, pid])}>
              <td className="w1"><button className="ic" aria-expanded={o} aria-label={adSoyad(p) + ' müraciətləri'}>{o ? <ChevronDown size={17} /> : <ChevronRight size={17} />}</button></td>
              <td><b>{adSoyad(p)}</b><small>{p.rayon}</small></td><td><FinTag p={p} /></td><td className="r" data-l="Müraciət"><b>{l.length}</b></td><td className="r" data-l="Məsələ">{meseleler(l).length}</td><td className="r" data-l="Açıq">{l.filter(aciq).length}</td><td data-l="Sonuncu">{fmt(hamisi[0].date)}</td></tr>
              {o && <tr className="ach"><td /><td colSpan={6}><MuracietIzi apps={hamisi} />
                <table className="mini kx"><tbody>{l.map(a => <tr key={a.id}><td><Link to={'/muracietler/' + a.id}>{a.no}</Link></td><td>{fmt(a.date)}</td><td className="mz0">{a.qisa}</td><td><ElaqeTag a={a} /></td><td><StatusTag s={a.status} /></td></tr>)}</tbody></table></td></tr>}</Fragment>
          })}</tbody></table>
          : <table className="kl kl-mu"><thead><tr><Th k="tarix">Qeydiyyat</Th><Th k="ad">Müraciət edən</Th><th>Məzmun</th><th>Əlaqə</th><th>Status</th><th>İcraçı</th><Th k="muddet">Müddət</Th></tr></thead><tbody>
            {dilim(rows).map(a => { const p = personOf(a.personId); return <tr key={a.id} className="click" onClick={() => nav('/muracietler/' + a.id)}>
              <td className="nw"><Link to={'/muracietler/' + a.id} onClick={e => e.stopPropagation()}>{a.no}</Link><small>{fmt(a.date)}, {a.usul}</small></td>
              <td className="nw"><PersonLine p={p} say={appsOf(p.id).length} /></td><td className="mz">{a.qisa}<small>{topicAd(a.topicId)}</small></td>
              <td className="nw"><ElaqeTag a={a} /></td><td className="nw"><StatusTag s={a.status} /></td><td className="nw">{a.icraci ? <>{a.icraci}{a.nezaret && <small>Nəzarətdədir</small>}</> : <span className="muted">Təyin edilməyib</span>}</td><td className="nw"><Muddet a={a} /></td></tr> })}
          </tbody></table>}
    </div>
      {total > 0 && <div className="pager"><span>{(pg - 1) * SAY + 1}–{Math.min(total, pg * SAY)} / {total}</span><button className="btn small" disabled={pg < 2} onClick={() => set('seh', String(pg - 1))}>Əvvəlki</button><button className="btn small" disabled={pg >= pages} onClick={() => set('seh', String(pg + 1))}>Növbəti</button></div>}
    </div>
  </>
}
