import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { MuracietIzi, Muddet, Panel } from '../components/ui'
import { aciq, adSoyad, gecikib, meseleler, qalan, tekrar, tezlikle, useStore } from '../store'
import { TOPICS } from '../data/refs'
import { addDays, fmt, fmtQisa, fmtUzun, TODAY } from '../util'

export default function Dashboard() {
  const { apps, mails, people, personOf, appsOf } = useStore()
  const [cedvel, setCedvel] = useState(false)
  const son30 = apps.filter(a => a.date > addDays(TODAY, -30))
  const gunler = Array.from({ length: 30 }, (_, i) => {
    const d = addDays(TODAY, i - 29), l = son30.filter(a => a.date === d), t = l.filter(tekrar).length
    return { d, t, u: l.length - t }
  })
  const max = Math.max(4, Math.ceil(Math.max(...gunler.map(g => g.t + g.u)) / 2) * 2)
  const movzu = TOPICS.map(t => ({ ...t, n: son30.filter(a => a.topicId === t.id).length })).filter(t => t.n).sort((a, b) => b.n - a.n)
  const top = people.map(p => ({ p, l: appsOf(p.id) })).sort((a, b) => b.l.length - a.l.length).slice(0, 4)
  const isler = [
    { n: mails.filter(m => m.state === 'yeni').length, ad: 'Yoxlanmalı e-poçt', to: '/poct' },
    { n: apps.filter(gecikib).length, ad: 'Müddəti keçib', to: '/muracietler?gorunus=gecikmis', c: 'gec' },
    { n: apps.filter(tezlikle).length, ad: '3 gün və daha az qalıb', to: '/muracietler?gorunus=tezlikle', c: 'tez' },
    { n: apps.filter(a => aciq(a) && !a.icraci && a.status !== 'FİN gözlənilir').length, ad: 'İcraçı təyin edilməyib', to: '/muracietler?gorunus=icracisiz' },
    { n: apps.filter(a => a.status === 'FİN gözlənilir').length, ad: 'FİN gözlənilir', to: '/muracietler?gorunus=fin' },
  ]
  const tecili = apps.filter(aciq).sort((a, b) => qalan(a) - qalan(b)).slice(0, 6)
  const ilkTarix = top.flatMap(t => t.l.map(a => a.date)).sort()[0]
  const tk = son30.filter(tekrar).length

  return <>
    <div className="head"><div><h1>İş masası</h1><p>{fmtUzun(TODAY)}</p></div></div>
    <div className="isler">{isler.map(i => <Link key={i.ad} to={i.to} className={i.n ? i.c : ''}><b>{i.n}</b><span>{i.ad}</span><ChevronRight size={16} /></Link>)}</div>
    <div className="g21"><div className="stack">
      <Panel title="Son 30 gündə daxil olan müraciətlər" sub={`${son30.length} müraciət, onlardan təkrar və dublikat: ${tk}`}
        action={<button className="btn small" onClick={() => setCedvel(!cedvel)}>{cedvel ? 'Qrafik' : 'Cədvəl'}</button>}>
        {cedvel ? <div className="scroll h260"><table className="mini"><thead><tr><th>Tarix</th><th className="r">İlkin</th><th className="r">Təkrar</th></tr></thead>
          <tbody>{gunler.map(g => <tr key={g.d}><td>{fmt(g.d)}</td><td className="r">{g.u}</td><td className="r">{g.t}</td></tr>)}</tbody></table></div>
          : <><div className="lg"><i className="i sq" />İlkin <i className="t sq" />Təkrar və dublikat</div>
            <div className="chart"><div className="yax">{[max, max / 2, 0].map(v => <span key={v}>{v}</span>)}</div>
              <div className="cols">{gunler.map((g, i) => <div key={g.d} className="col" tabIndex={0} aria-label={`${fmt(g.d)}: ilkin ${g.u}, təkrar ${g.t}`}>
                <div className="stk">{g.t > 0 && <i className="t" style={{ height: g.t / max * 100 + '%' }} />}{g.u > 0 && <i className="i" style={{ height: g.u / max * 100 + '%' }} />}</div>
                {i % 7 === 1 && <small>{fmtQisa(g.d)}</small>}
                <span className={'tip' + (i > 22 ? ' sol' : '')}><b>{fmt(g.d)}</b>İlkin: {g.u}<br />Təkrar: {g.t}</span></div>)}</div></div></>}
      </Panel>
      <Panel title="Ən çox təkrar müraciət edənlər" sub="Hər sətir ayrıca məsələdir, hər nöqtə bir müraciət">
        <div className="toplar">{top.map(({ p, l }) => <div key={p.id}>
          <div className="top-ad"><Link to={'/muracietler/' + l[0].id}>{adSoyad(p)}</Link><span>{l.length} müraciət, {meseleler(l).length} məsələ</span></div>
          <MuracietIzi apps={l} bas={ilkTarix} /></div>)}</div>
      </Panel>
    </div><div className="stack">
      <Panel title="Mövzular üzrə" sub="Son 30 gün">
        <div className="bars">{movzu.map(t => <Link key={t.id} to={`/muracietler?movzu=${t.id}&dovr=30`}><span>{t.ad}</span><div><i style={{ width: `calc((100% - 34px) * ${t.n / movzu[0].n})` }} /><b>{t.n}</b></div></Link>)}</div>
      </Panel>
      <Panel title="İcra müddəti yaxın olanlar" action={<Link className="more" to="/muracietler?gorunus=gecikmis">Gecikənlər</Link>}>
        <ul className="tec">{tecili.map(a => <li key={a.id}><Link to={'/muracietler/' + a.id}>{a.qisa}</Link><div><span>{adSoyad(personOf(a.personId))}</span><Muddet a={a} /></div></li>)}</ul>
      </Panel>
    </div></div>
  </>
}
