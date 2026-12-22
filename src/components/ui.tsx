import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, BadgeCheck, CircleHelp, Copy } from 'lucide-react'
import type { App, Person, Status } from '../data/types'
import { aciq, adSoyad, gecikib, meseleler, qalan, tekrar, tezlikle } from '../store'
import { addDays, daysBetween, fmt, fmtQisa, TODAY } from '../util'

const TON: Record<Status, string> = { 'Qeydiyyata alınıb': 'mavi', 'FİN gözlənilir': 'sari', 'Baxılmadadır': 'narinci', 'İcradadır': 'petrol', 'Vizadadır': 'viza', 'İmzadadır': 'benov', 'İcra olunub': 'yasil' }
export const StatusTag = ({ s }: { s: Status }) => <span className={'tag ' + TON[s]}>{s}</span>
export const ElaqeTag = ({ a }: { a: App }) => a.elaqe === 'İlkin' ? <span className="muted">İlkin</span>
  : <span className={'elaqe' + (tekrar(a) ? ' t' : '')}><Copy size={13} />{a.elaqe}</span>

export function Muddet({ a }: { a: App }) {
  if (!aciq(a)) return <span className="muted">Bağlanıb</span>
  const q = qalan(a)
  return <span className={'muddet' + (gecikib(a) ? ' gec' : tezlikle(a) ? ' tez' : '')}>
    {(gecikib(a) || tezlikle(a)) && <AlertTriangle size={13} />}
    {q < 0 ? `${-q} gün gecikib` : q === 0 ? 'Bu gün bitir' : `${q} gün qalıb`}
  </span>
}
export const FinTag = ({ p }: { p: Person }) => p.fin
  ? <span className="fin">{p.fin}{p.verified && <BadgeCheck size={14} aria-label="Reyestrdən təsdiqlənib" />}</span>
  : <span className="fin yox"><CircleHelp size={14} />FİN yoxdur</span>

export const Panel = ({ title, sub, action, children, className = '' }: { title: string; sub?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) =>
  <section className={'panel ' + className}><header><div><h2>{title}</h2>{sub && <p>{sub}</p>}</div>{action}</header>{children}</section>

export const Field = ({ label, req, err, hint, wide, children }: { label: string; req?: boolean; err?: string; hint?: ReactNode; wide?: boolean; children: ReactNode }) =>
  <label className={'field' + (wide ? ' wide' : '') + (err ? ' err' : '')}><span>{label}{req && <b aria-label="məcburi"> *</b>}</span>{children}{err ? <em role="alert">{err}</em> : hint && <small>{hint}</small>}</label>

/** Vətəndaşın bütün müraciətləri zaman oxunda, hər məsələ ayrıca sətirdə. */
export function MuracietIzi({ apps, current, bas: ilk }: { apps: App[]; current?: string; bas?: string }) {
  if (!apps.length) return null
  const dates = apps.map(a => a.date).sort()
  const total = Math.max(14, daysBetween(ilk ?? dates[0], TODAY) + 4)
  const from = addDays(TODAY, -total)
  const x = (d: string) => (daysBetween(from, d) / total) * 100
  return <div className="iz">
    {meseleler(apps).map(l => {
      const bas = l.find(a => !tekrar(a)) ?? l.at(-1)!
      return <div className="iz-row" key={bas.id}>
        <div className="iz-ad"><span>{bas.qisa}</span><b>{l.length}</b></div>
        <div className="iz-ox">
          {l.map(a => <Link key={a.id} to={'/muracietler/' + a.id} style={{ left: x(a.date) + '%' }}
            className={(tekrar(a) ? 't' : 'i') + (a.id === current ? ' cari' : '')} aria-label={`${a.no}, ${fmt(a.date)}, ${a.elaqe}`}>
            <span className="tip"><b>{a.no}</b>{fmt(a.date)} · {a.elaqe}<br />{a.status}</span></Link>)}
        </div>
      </div>
    })}
    <div className="iz-alt"><span>{fmtQisa(from)}</span><span className="lg"><i className="i" />İlkin <i className="t" />Təkrar / dublikat</span><span>bu gün</span></div>
  </div>
}

export const PersonLine = ({ p, say }: { p: Person; say?: number }) => <><b className="pl">{adSoyad(p)}</b><small className="pf"><FinTag p={p} />{say && say > 1 ? <span className="say" title={`Bu vətəndaşdan ${say} müraciət`}>{say} müraciət</span> : null}</small></>
