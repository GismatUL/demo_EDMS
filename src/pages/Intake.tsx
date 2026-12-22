import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Ban, Check, FileText, Send, Sparkles } from 'lucide-react'
import { ElaqeTag, Field, FinTag, MuracietIzi } from '../components/ui'
import { adSoyad, meseleler, tekrar, useStore } from '../store'
import { NOVLER, TOPICS } from '../data/refs'
import { REYESTR } from '../data/seed'
import type { Elaqe, Mail, Nov, Person } from '../data/types'
import { fmt, TODAY } from '../util'

function isarele(m: Mail): ReactNode[] {
  const v = Object.values(m.tapilan).filter(Boolean).sort((a, b) => b.length - a.length)
  if (!v.length) return [m.body]
  return m.body.split(new RegExp(`(${v.join('|')})`, 'g')).map((x, i) => v.includes(x) ? <mark key={i}>{x}</mark> : x)
}

export default function Intake() {
  const { mails } = useStore()
  const [sel, setSel] = useState(mails.find(m => m.state === 'yeni')?.id ?? mails[0].id)
  const m = mails.find(x => x.id === sel)!
  return <>
    <div className="head"><div><h1>E-poçt qəbulu</h1><p>Süni intellekt məktubu oxuyub qeydiyyat təklifi hazırlayır. Müraciət yalnız əməkdaş təsdiqlədikdən sonra nömrə alır.</p></div></div>
    <div className="intake">
      <ul className="mails" aria-label="Məktublar">{mails.map(x => <li key={x.id}><button aria-current={x.id === sel} onClick={() => setSel(x.id)}><span className="ml1"><b>{x.fromName}</b><time>{x.date === TODAY ? x.saat : fmt(x.date).slice(0, 5)}</time></span><span>{x.subject}</span><small className={x.state === 'yeni' ? 'n' : ''}>{x.state === 'yeni' ? 'Yoxlanmalıdır' : x.state === 'qeydiyyatda' ? 'Qeydiyyata alınıb' : x.state === 'müraciət deyil' ? 'Müraciət deyil' : x.state}</small></button></li>)}</ul>
      <Mektub key={m.id} m={m} />
    </div>
  </>
}

function Mektub({ m }: { m: Mail }) {
  const { people, personOf, appsOf, apps, register, updateMail, notify } = useStore()
  const oxsar = m.oxsar ? apps.find(a => a.id === m.oxsar!.appId) : undefined
  const kok = oxsar ? (tekrar(oxsar) ? oxsar.esasId! : oxsar.id) : null
  const [f, setF] = useState(m.teklif)
  const [e, setE] = useState<Elaqe>(oxsar ? 'Təkrar' : 'İlkin')
  const [sorgu, setSorgu] = useState(false)
  const [metn, setMetn] = useState(`Hörmətli müraciətçi,\n\n"${m.subject}" mövzulu məktubunuz daxil olub. Müraciətinizə baxılması üçün aşağıdakı məlumatı bu məktuba cavab olaraq göndərməyinizi xahiş edirik:\n\n1. Ad, soyad, ata adı\n2. FİN\n3. Əlaqə nömrəsi\n4. Yaşayış ünvanı\n\nBu məlumatı vətəndaş portalında (portal.ombudsman.az) həmin e-poçt ünvanı ilə daxil olaraq da təqdim edə bilərsiniz.\n\nHörmətlə,\nOmbudsman Aparatı`)
  const p: Person = m.personId ? personOf(m.personId) : { ...(people.find(x => x.fin && x.fin === m.tapilan.fin) ?? REYESTR.find(x => x.fin && x.fin === m.tapilan.fin) ?? { id: 'mail-' + m.id, fin: null, ad: '', soyad: '', ata: '', cins: '' as const, dogum: '', rayon: '', unvan: '', tel: '', verified: false }), email: m.from, ...(m.tapilan.tel ? { tel: m.tapilan.tel } : {}) }
  const evvelki = m.personId ? appsOf(m.personId) : []
  const bitib = m.state === 'qeydiyyatda' || m.state === 'müraciət deyil', deyil = f.eminlik < 50
  const app = apps.find(a => a.id === m.appId)
  const tesdiq = () => {
    const a = register({ ...f, usul: 'E-mail', hesab: m.from, metn: m.body, files: m.files, elaqe: e, esasId: e === 'İlkin' ? null : kok }, p, 'E-poçtdan qeydiyyata alındı: süni intellektin təklifi əməkdaş tərəfindən təsdiqləndi')
    updateMail(m.id, { state: 'qeydiyyatda', appId: a.id })
  }
  const sil = () => { updateMail(m.id, { state: 'müraciət deyil' }); notify('Məktub müraciət sayılmadı, poçt arxivində saxlanıldı') }

  return <>
    <article className="panel mektub"><header><div><h2>{m.subject}</h2><p>{m.fromName}, {m.from}</p></div></header><div className="metn"><p>{isarele(m)}</p>{m.files.length > 0 && <ul className="files">{m.files.map(x => <li key={x}><FileText size={16} />{x}</li>)}</ul>}
      {Object.keys(m.tapilan).length > 0 && <p className="hint"><mark>İşarələnmiş</mark> hissələr mətndən avtomatik tapılıb.</p>}</div></article>
    <section className="panel teklif"><header><div><h2><Sparkles size={17} />Qeydiyyat təklifi</h2><p>{deyil ? 'Bu məktub çox güman ki, müraciət deyil' : `Mövzu üzrə əminlik: ${f.eminlik}%`}</p></div></header>
      {bitib ? <div className="empty"><h2>{app ? 'Qeydiyyata alınıb' : 'Müraciət sayılmayıb'}</h2>{app ? <><Link className="btn primary" to={'/muracietler/' + app.id}>{app.no}</Link><p>Portala giriş dəvəti göndərildi: {m.from}</p></> : <button className="btn" onClick={() => updateMail(m.id, { state: 'yeni' })}>Yoxlamaya qaytar</button>}</div>
        : sorgu ? <div className="pad"><Field label={`Kimə: ${m.from}`}><textarea rows={13} value={metn} onChange={x => setMetn(x.target.value)} /></Field><div className="acts"><button className="btn primary" onClick={() => { updateMail(m.id, { state: 'FİN sorğusu göndərilib' }); setSorgu(false); notify('FİN sorğusu göndərildi (nümunə)') }}><Send size={16} />Göndər</button><button className="btn" onClick={() => setSorgu(false)}>Geri</button></div></div>
          : <><div className="pad">
            <div className="kim"><div><b>{p.fin ? adSoyad(p) : 'Vətəndaş müəyyən edilməyib'}</b><FinTag p={p} /></div>
              <p>{m.personId ? `Sistemdə var: ${evvelki.length} müraciət, ${meseleler(evvelki).length} məsələ${p.email !== m.from ? '. Yeni e-poçt ünvanından yazıb, FİN ilə tanınıb' : ''}` : p.fin ? 'Reyestrdə tapıldı, sistemdə ilk müraciətidir' : 'Məktubda FİN yoxdur'}</p></div>
            {evvelki.length > 0 && <MuracietIzi apps={evvelki} />}
            {oxsar && <div className="note oxra"><span><b>Mətn {m.oxsar!.faiz}% oxşardır:</b> <Link to={'/muracietler/' + oxsar.id}>{oxsar.no}</Link>, {fmt(oxsar.date)} <ElaqeTag a={oxsar} /></span></div>}
            <div className="form two">
              <Field label="Qısa məzmun" wide><input value={f.qisa} onChange={x => setF({ ...f, qisa: x.target.value })} /></Field>
              <Field label="Mövzu"><select value={f.topicId} onChange={x => { const t = TOPICS.find(y => y.id === Number(x.target.value))!; setF({ ...f, topicId: t.id, sub: t.subs[0] }) }}>{TOPICS.map(t => <option key={t.id} value={t.id}>{t.ad}</option>)}</select></Field>
              <Field label="Alt mövzu"><select value={f.sub} onChange={x => setF({ ...f, sub: x.target.value })}>{TOPICS.find(t => t.id === f.topicId)!.subs.map(s => <option key={s}>{s}</option>)}</select></Field>
              <Field label="Növ"><select value={f.nov} onChange={x => setF({ ...f, nov: x.target.value as Nov })}>{NOVLER.map(n => <option key={n}>{n}</option>)}</select></Field>
              <Field label="Əlaqə"><select value={e} disabled={!kok} onChange={x => setE(x.target.value as Elaqe)}><option>İlkin</option><option>Təkrar</option><option>Dublikat</option><option>Əlaqəli</option></select></Field>
            </div></div>
            <footer>{deyil ? <><button className="btn primary" onClick={sil}><Ban size={16} />Müraciət deyil</button><button className="btn" onClick={tesdiq}>Yenə də qeydiyyata al</button></>
              : p.fin ? <><button className="btn primary" disabled={!f.qisa.trim()} onClick={tesdiq}><Check size={16} />Təsdiqlə və qeydiyyata al</button><button className="btn" onClick={sil}>Müraciət deyil</button></>
                : <><button className="btn primary" onClick={() => setSorgu(true)}><Send size={16} />{m.state === 'yeni' ? 'FİN sorğusu hazırla' : 'Sorğunu təkrarla'}</button><button className="btn" onClick={tesdiq}>FİN olmadan qeydiyyata al</button><button className="btn link" onClick={sil}>Müraciət deyil</button></>}</footer></>}
    </section>
  </>
}
