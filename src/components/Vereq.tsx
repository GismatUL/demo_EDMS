import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { FileText } from 'lucide-react'
import type { App, Cavab, Person } from '../data/types'
import { ataAdi } from '../cavab'
import { Panel } from './ui'
import { useStore } from '../store'
import { fmt, fmtUzun } from '../util'

/** Məktubun görünüşü: həm yazı ekranında, həm də viza və imzada eyni vərəq göstərilir. */
export function Vereq({ a, c, p, apps, children }: { a: App; c: Cavab; p: Person; apps: App[]; children: ReactNode }) {
  const l = [a, ...c.hamcinin.map(h => apps.find(x => x.id === h.appId)!)]
  return <div className="vereq">
    <div className="v-bas"><b>Ombudsman Aparatı</b><span>{fmtUzun(c.tarix)}{a.status !== 'İcra olunub' && <small>Xaric nömrəsi imzadan sonra verilir</small>}</span></div>
    <div className="v-kime"><b>{[p.soyad, p.ad, ataAdi(p)].filter(Boolean).join(' ')}</b><span>{c.usul === 'E-mail' ? p.email : [p.rayon, p.unvan].filter(Boolean).join(', ')}</span></div>
    <p className="v-no">Cavab verilən {l.length > 1 ? 'müraciətlər' : 'müraciət'}: {l.map(x => `${x.no} (${fmt(x.date)})`).join('; ')}</p>
    <p>Hörmətli {[p.ad, ataAdi(p)].filter(Boolean).join(' ')},</p>
    {children}
    <div className="v-imza"><span>Hörmətlə,</span><b>{a.imzalayan || 'İmza edən şəxs vizaya göndərəndə seçilir'}</b>{a.status === 'İcra olunub' && <span className="tag yasil">İmzalanıb</span>}</div>
  </div>
}

export function CavabPanel({ a }: { a: App }) {
  const { apps, personOf } = useStore()
  const e = a.cavabId ? apps.find(x => x.id === a.cavabId)! : a, c = e.cavab, v = c?.versiyalar
  if (!c || !v?.length) return null
  const netice = a.cavabId ? c.hamcinin.find(h => h.appId === a.id)?.netice : c.netice
  return <Panel title="Cavab" sub={`Hazırlayan: ${c.yazan}, versiya ${v.length}`} action={<span className="tag petrol">{netice}</span>}>
    {a.cavabId && <p className="pad hint">Birgə cavab, əsas müraciət: <Link to={'/muracietler/' + e.id}>{e.no}</Link></p>}
    <Vereq a={e} c={c} p={personOf(e.personId)} apps={apps}><p className="v-metn">{v.at(-1)!.metn}</p></Vereq>
    <dl className="c-dl"><dt>Göndərilmə forması</dt><dd>{c.usul}</dd>{e.nov === 'Şikayət' && <><dt>Hüquqi kateqoriya</dt><dd>{c.kateqoriyalar.join(', ')}</dd><dt>Şikayət olunan subyekt</dt><dd>{c.subyekt}</dd></>}<dt>Qeydlər</dt><dd>{[c.meslehet && 'Hüquqi məsləhət verilib', c.meruze && 'İllik məruzəyə daxildir'].filter(Boolean).join(', ') || '—'}</dd></dl>
    {c.files.length > 0 && <ul className="files pad">{c.files.map(f => <li key={f}><FileText size={16} />{f}</li>)}</ul>}
    {v.length > 1 && <details><summary>Əvvəlki versiyalar ({v.length - 1})</summary><div className="pad">{v.slice(0, -1).map((x, i) => <div key={i} className="v-kohne"><b>Versiya {i + 1}, {fmt(x.tarix)}</b><p>{x.metn}</p></div>)}</div></details>}
  </Panel>
}
