import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Check, FileText, Plus } from 'lucide-react'
import { Vereq } from '../components/Vereq'
import { Yazisma } from '../components/Yazisma'
import { useStore } from '../store'
import { fmt, fmtUzun } from '../util'
import { izah, MERHELE, merhele, merheleAd } from './data'

const TON = ['mavi', 'petrol', 'benov', 'yasil']

export function Cabinet() {
  const { sessiya, gorunen, sorgular, personOf } = useStore()
  const p = personOf(sessiya!.personId!), menim = sorgular.filter(s => s.email === sessiya!.email)
  const cavabGozleyir = (id: string) => gorunen.find(a => a.id === id)?.yazisma?.at(-1)?.kimden === 'Aparat'
  return <div className="p-in p-sec"><div className="head"><div><h1>Müraciətlərim</h1><p>{gorunen.length} müraciət</p></div><Link className="btn primary" to="/portal/muraciet"><Plus size={17} />Yeni müraciət</Link></div>
    {p.email !== sessiya!.email && <div className="note mavi blk">Bu hesabdan göndərilən müraciətlər göstərilir. Başqa ünvandan və ya kağızla verdiyiniz müraciətlər şəxsiyyətiniz əlavə yoxlanıldıqdan sonra görünəcək.</div>}
    {gorunen.length ? <ul className="p-list">{gorunen.map(a => <li key={a.id}><Link to={'/portal/kabinet/' + a.id}><span><b>{a.qisa}</b><small>{a.no}, {fmt(a.date)}</small></span>{cavabGozleyir(a.id) && a.status !== 'İcra olunub' && <span className="tag narinci">Sizdən məlumat gözlənilir</span>}<span className={'tag ' + TON[merhele(a)]}>{merheleAd(a)}</span></Link></li>)}</ul>
      : <div className="p-kart orta"><h2>Hələ müraciətiniz yoxdur</h2><Link className="btn primary" to="/portal/muraciet">Müraciət et</Link></div>}
    {menim.length > 0 && <><h2 className="p-h2">Digər sorğularım</h2><ul className="p-list">{menim.map(s => <li key={s.id}><div><span><b>{s.nov}</b><small>{s.nov === 'Qəbula yazılma' ? `${s.merkez}, ${fmt(s.gun!)}, saat ${s.saat}` : `${s.altnov}, ${fmt(s.tarix)}`}</small>{s.cavab && <p className="p-cvb">{s.cavab}</p>}</span><span className={'tag ' + (s.status === 'Gözləyir' ? 'mavi' : s.status === 'İmtina edilib' ? 'sari' : 'yasil')}>{s.status}</span></div></li>)}</ul></>}
  </div>
}

export function Track() {
  const { id } = useParams(), { gorunen, apps, personOf } = useStore()
  const a = gorunen.find(x => x.id === id)
  if (!a) return <div className="empty"><h2>Müraciət tapılmadı</h2><Link to="/portal/kabinet">Müraciətlərimə qayıt</Link></div>
  const m = merhele(a), bagli = m === 3, e = a.cavabId ? apps.find(x => x.id === a.cavabId)! : a, metn = e.cavab?.versiyalar.at(-1)?.metn
  return <div className="p-in p-sec p-izl"><Link to="/portal/kabinet" className="back"><ArrowLeft size={16} />Müraciətlərim</Link><h1>{a.qisa}</h1><p className="hint">{a.no}, {fmtUzun(a.date)}</p>
    <section className="panel p-mer"><ol>{MERHELE.map((s, i) => <li key={s} className={i < m || bagli ? 'ok' : i === m ? 'cari' : ''} aria-current={i === m ? 'step' : undefined}><i>{i < m || bagli ? <Check size={16} /> : i + 1}</i>{s}</li>)}</ol><p>{bagli && !metn ? 'Müraciətinizə baxılıb. Cavab sizə portal işə düşməzdən əvvəl göndərilib və burada saxlanılmayıb.' : izah(a)}</p></section>
    {bagli && e.cavab && metn && <section className="panel"><header><h2>Rəsmi cavab</h2></header><Vereq a={e} c={e.cavab} p={personOf(e.personId)} apps={apps}><p className="v-metn">{metn}</p></Vereq>{e.cavab.files.length > 0 && <ul className="files pad">{e.cavab.files.map(f => <li key={f}><FileText size={16} />{f}</li>)}</ul>}</section>}
    <Yazisma a={a} men="Vətəndaş" />
    <section className="panel"><header><h2>Müraciətinizin mətni</h2></header><div className="metn"><p>{a.metn}</p>{a.files.length > 0 && <ul className="files">{a.files.map(f => <li key={f}><FileText size={16} />{f}</li>)}</ul>}</div></section>
  </div>
}
