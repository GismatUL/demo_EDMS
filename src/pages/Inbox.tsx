import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import { Muddet, StatusTag } from '../components/ui'
import { adSoyad, useStore } from '../store'
import type { YonTip } from '../data/types'
import { fmt } from '../util'

const TABLAR: [string, YonTip | ''][] = [['Hamısı', ''], ['İcra üçün', 'İcra üçün'], ['Müştərək icra üçün', 'Müştərək icra üçün'], ['Baxılma üçün', 'Baxılma üçün'], ['Viza üçün', 'Viza üçün'], ['İmza üçün', 'İmza üçün'], ['Məlumat üçün', 'Məlumat üçün']]

export default function Inbox() {
  const { apps, user, personOf, appsOf, tanis } = useStore()
  const [tab, setTab] = useState<YonTip | ''>(''), [kohne, setKohne] = useState(false)
  const hamisi = apps.flatMap(a => a.yon.filter(y => y.kime === user && (kohne || y.hal === 'Gözləyir')).map(y => ({ a, y })))
    .sort((x, y) => Number(y.y.hal === 'Gözləyir') - Number(x.y.hal === 'Gözləyir') || x.a.due.localeCompare(y.a.due))
  const l = hamisi.filter(x => !tab || x.y.tip === tab)
  return <>
    <div className="head"><div><h1>Mənə göndərilənlər</h1><p>{user}</p></div><label className="chk sade"><input type="checkbox" checked={kohne} onChange={e => setKohne(e.target.checked)} />Tamamlananları da göstər</label></div>
    <div className="tabs">{TABLAR.map(([ad, t]) => <button key={ad} aria-pressed={tab === t} onClick={() => setTab(t)}>{ad}<span>{hamisi.filter(x => !t || x.y.tip === t).length}</span></button>)}</div>
    <div className="panel tbl"><div className="scroll">{!l.length ? <div className="empty"><h2>Gözləyən müraciət yoxdur</h2><p>Yuxarıdakı "İstifadəçi" siyahısından başqa əməkdaşın iş siyahısına keçə bilərsiniz.</p></div>
      : <table className="kl kl-in"><thead><tr><th>Göndərilmə növü</th><th>Müraciət</th><th>Müraciət edən</th><th>Göndərən və dərkənar</th><th>Status</th><th>Müddət</th><th /></tr></thead><tbody>
        {l.map(({ a, y }) => { const p = personOf(a.personId), n = appsOf(p.id).length, g = y.hal === 'Gözləyir'; return <tr key={y.id}>
          <td className="nw"><span className={'yt ' + (y.tip === 'İcra üçün' ? 'esas' : '')}>{y.tip}</span></td>
          <td className="mz"><Link to={'/muracietler/' + a.id}>{g ? <b>{a.qisa}</b> : a.qisa}</Link><small>{a.no}</small>{a.yazisma?.at(-1)?.kimden === 'Vətəndaş' && <span className="say">Vətəndaşdan yeni məlumat</span>}</td>
          <td className="nw">{adSoyad(p)}<small>{n > 1 ? <span className="say">{n} müraciət</span> : 'İlk müraciəti'}</small></td>
          <td className="mz">{y.kimden}, {fmt(y.date)}<small>{y.qeyd}</small></td><td className="nw"><StatusTag s={a.status} /></td><td className="nw"><Muddet a={a} /></td>
          <td className="nw r">{g && y.tip === 'Məlumat üçün' ? <button className="btn small" onClick={() => tanis(a.id, y.id)}><Check size={15} />Tanış oldum</button> : g ? <Link className="btn small" to={'/muracietler/' + a.id}>Aç</Link> : <span className="muted">{y.hal}</span>}</td></tr> })}
      </tbody></table>}</div></div>
  </>
}
