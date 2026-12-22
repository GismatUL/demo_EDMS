import { useState } from 'react'
import { Check } from 'lucide-react'
import { FinTag } from '../components/ui'
import { adSoyad, useStore } from '../store'
import type { PortalSorgu } from '../data/types'
import { fmt } from '../util'

export default function PortalRequests() {
  const { sorgular } = useStore()
  return <><div className="head"><div><h1>Portal sorğuları</h1><p>İnformasiya sorğuları və qəbula yazılanlar. Portaldan gələn müraciətlər "Mənə göndərilənlər" bölməsindədir.</p></div></div>
    {sorgular.length ? <div className="stack">{[...sorgular].sort((a, b) => Number(b.status === 'Gözləyir') - Number(a.status === 'Gözləyir')).map(s => <Sorgu key={s.id} s={s} />)}</div> : <div className="panel empty"><h2>Yeni sorğu yoxdur</h2></div>}</>
}
function Sorgu({ s }: { s: PortalSorgu }) {
  const { personOf, sorguCavab } = useStore(), p = personOf(s.personId), [t, setT] = useState(''), qebul = s.nov === 'Qəbula yazılma'
  return <section className="panel"><header><div><h2>{s.nov}{s.altnov && `: ${s.altnov.toLocaleLowerCase('az')}`}</h2><p>{adSoyad(p)}, {fmt(s.tarix)} <FinTag p={p} /></p></div><span className={'tag ' + (s.status === 'Gözləyir' ? 'narinci' : s.status === 'İmtina edilib' ? 'sari' : 'yasil')}>{s.status}</span></header>
    <div className="pad">{qebul && <p><b>{s.merkez}, {fmt(s.gun!)}, saat {s.saat}</b></p>}<p>{s.metn}</p>
      {s.status === 'Gözləyir' ? <><label className="field"><span>{qebul ? 'Qeyd (imtina üçün məcburidir)' : 'Cavab'}</span><textarea rows={qebul ? 2 : 4} value={t} onChange={e => setT(e.target.value)} /></label><div className="acts">{qebul ? <><button className="btn primary" onClick={() => sorguCavab(s.id, 'Təsdiqlənib', t.trim())}><Check size={16} />Vaxtı təsdiqlə</button><button className="btn" disabled={!t.trim()} onClick={() => sorguCavab(s.id, 'İmtina edilib', t.trim())}>İmtina et</button></> : <button className="btn primary" disabled={!t.trim()} onClick={() => sorguCavab(s.id, 'Cavablandırılıb', t.trim())}>Cavabı göndər</button>}</div></> : s.cavab && <p className="hint">Cavab: {s.cavab}</p>}</div></section>
}
