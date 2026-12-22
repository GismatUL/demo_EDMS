import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Check, FileText, PenLine, Send } from 'lucide-react'
import { ElaqeTag, FinTag, Muddet, MuracietIzi, Panel, StatusTag } from '../components/ui'
import { adSoyad, meseleler, tekrar, useStore } from '../store'
import { telFmt } from '../tel'
import { Yazisma } from '../components/Yazisma'
import { CavabPanel } from '../components/Vereq'
import { SebebDialog, YonDialog, YonYolu } from '../components/Yonlendirme'
import { geriQaytar, gozleyen, imzala, vizaVer } from '../routing'
import { RAHBARLER, topicAd } from '../data/refs'
import type { App, Elaqe, Status, Yon, YonTip } from '../data/types'
import { fmt } from '../util'

const ADDIM: Status[] = ['Qeydiyyata alınıb', 'Baxılmadadır', 'İcradadır', 'Vizadadır', 'İmzadadır', 'İcra olunub']
const QERAR: [Elaqe, string][] = [['İlkin', 'Yeni məsələdir, ayrıca baxılır'], ['Təkrar', 'Əvvəlki işə bağlanır'], ['Dublikat', 'Eyni sənəd ikinci dəfə gəlib'], ['Əlaqəli', 'Ayrıca baxılır, əlaqə saxlanılır']]

export default function Detail() {
  const { id } = useParams()
  const { apps, user } = useStore()
  const a = apps.find(x => x.id === id)
  if (!a) return <div className="empty"><h2>Müraciət tapılmadı</h2><Link to="/muracietler">Siyahıya qayıt</Link></div>
  return <Body key={a.id + user} a={a} />
}

function Body({ a }: { a: App }) {
  const { apps, personOf, appsOf, updateApp, decide, notify, user, yonlendir, tanis, axin } = useStore()
  const p = personOf(a.personId), hamisi = appsOf(p.id), diger = hamisi.filter(x => x.id !== a.id)
  const evvelki = diger.filter(x => x.date < a.date || (x.date === a.date && x.id < a.id))
  const [tab, setTab] = useState<'metn' | 'diger' | 'tarixce'>('metn')
  const [secim, setSecim] = useState<Elaqe>(a.elaqe)
  const uygun = [...evvelki].sort((x, y) => Number(y.topicId === a.topicId) - Number(x.topicId === a.topicId) || Number(!tekrar(y)) - Number(!tekrar(x)))
  const [esas, setEsas] = useState(a.esasId ?? uygun[0]?.id ?? '')
  const [dialoq, setDialoq] = useState<'' | 'gonder' | 'sebeb'>('')
  const menim = gozleyen(a, user), var_ = (t: YonTip) => menim.find(y => y.tip === t)
  const baxilma = var_('Baxılma üçün'), melumat = var_('Məlumat üçün'), musterek = var_('Müştərək icra üçün'), icra = var_('İcra üçün'), imza = var_('İmza üçün'), viza = var_('Viza üçün')
  const rehber = RAHBARLER.includes(user), bagli = a.status === 'İcra olunub'
  // Əsas icraçını yalnız rəhbərlik təyin edir və ya dəyişir
  const tipler: YonTip[] = rehber && a.status !== 'FİN gözlənilir' && a.status !== 'İmzadadır' && a.status !== 'Vizadadır' ? ['İcra üçün', 'Müştərək icra üçün', 'Baxılma üçün', 'Məlumat üçün'] : ['Baxılma üçün', 'Məlumat üçün']
  const evvelkiIcraci = diger.find(x => x.icraci && x.topicId === a.topicId)?.icraci
  const qayidan = a.status === 'İcradadır' ? a.yon.filter(y => y.sebeb).at(-1) : undefined
  const gozlenen = [...new Set(a.yon.filter(y => y.hal === 'Gözləyir' && y.tip !== 'Məlumat üçün').map(y => y.kime))]
  const hal = (id: string, h: Yon['hal']) => a.yon.map(y => y.id === id ? { ...y, hal: h } : y)
  const step = ADDIM.indexOf(a.status), esasApp = apps.find(x => x.id === a.esasId)
  const deyisib = secim !== a.elaqe || (secim !== 'İlkin' && esas !== a.esasId)
  const kec = (patch: Partial<App>, ne: string) => { updateApp(a.id, patch, ne); notify(ne) }

  return <>
    <Link to="/muracietler" className="back"><ArrowLeft size={16} />Vətəndaş müraciətləri</Link>
    <div className="head"><div><h1>{a.qisa}</h1><p className="meta"><b>{a.no}</b><span>{fmt(a.date)}</span><StatusTag s={a.status} /><Muddet a={a} /></p></div>
      <div className="acts">
        {melumat && <button className="btn" onClick={() => tanis(a.id, melumat.id)}><Check size={16} />Tanış oldum</button>}
        {musterek && <button className="btn" onClick={() => kec({ yon: hal(musterek.id, 'İcra edilib') }, 'Müştərək icra tamamlandı')}><Check size={16} />Öz hissəmi icra etdim</button>}
        {viza && <button className="btn" onClick={() => setDialoq('sebeb')}>Vizadan imtina et</button>}
        {imza && <button className="btn" onClick={() => setDialoq('sebeb')}>Geri qaytar</button>}
        {!bagli && <button className={'btn' + (icra || imza || viza ? '' : ' primary')} onClick={() => setDialoq('gonder')}><Send size={16} />{baxilma && rehber ? 'Dərkənar yaz və göndər' : 'Göndər'}</button>}
        {icra && <Link className="btn primary" to={`/muracietler/${a.id}/cavab`}><PenLine size={16} />{a.cavab?.metn ? 'Cavaba davam et' : 'Cavab yaz'}</Link>}
        {viza && <button className="btn primary" onClick={() => axin(a.id, x => vizaVer(x, viza.id, user), 'Viza verildi')}><Check size={16} />Viza ver</button>}
        {imza && <button className="btn primary" onClick={() => axin(a.id, x => imzala(x, imza.id, user), 'Cavab imzalandı, müraciət bağlandı')}>İmzala və bağla</button>}
      </div></div>
    {step >= 0 ? <ol className="steps">{ADDIM.map((s, i) => <li key={s} className={i < step || a.status === 'İcra olunub' ? 'ok' : i === step ? 'cari' : ''} aria-current={i === step ? 'step' : undefined}><i>{i < step || a.status === 'İcra olunub' ? <Check size={13} /> : i + 1}</i><span>{s}</span></li>)}</ol>
      : <div className="note sari"><b>Vətəndaşın FİN-i hələ alınmayıb.</b> Müraciətin nömrəsi və tarixi saxlanılıb. FİN daxil olduqdan sonra şəxs müəyyənləşdirilir və müraciət icraya yönəldilir.</div>}
    {qayidan && <div className="note oxra"><b>{qayidan.tip === 'Viza üçün' ? 'Vizadan imtina edilib' : 'İmzadan geri qaytarılıb'} ({qayidan.kime}):</b> {qayidan.sebeb}</div>}
    <div className="g21">
      <div className="stack">
        <CavabPanel a={a} />
        <Panel title="Bu vətəndaşın müraciətləri" sub={hamisi.length > 1 ? `${hamisi.length} müraciət, ${meseleler(hamisi).length} məsələ` : 'Bu, vətəndaşın ilk müraciətidir'}><MuracietIzi apps={hamisi} current={a.id} /></Panel>
        <Panel title="Yönləndirmə" sub={bagli ? 'Müraciət bağlanıb' : a.cavabId ? 'Birgə cavabla birlikdə hərəkət edir' : gozlenen.length ? 'Hazırda kimdədir: ' + gozlenen.join(', ') : 'Növbəti addım: baxılma üçün göndərmək'} action={a.nezaret ? <span className="tag narinci">Nəzarətdədir</span> : undefined}><YonYolu l={a.yon} kim={user} /></Panel>
        <Yazisma a={a} men="Aparat" />
        <section className="panel">
          <div className="tabs in">{([['metn', 'Müraciətin mətni'], ['diger', `Digər müraciətləri (${diger.length})`], ['tarixce', 'Əməliyyat tarixçəsi']] as const).map(([k, l]) => <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)}>{l}</button>)}</div>
          {tab === 'metn' && <div className="metn"><p>{a.metn}</p><h3>Əlavə olunmuş sənədlər</h3>{a.files.length ? <ul className="files">{a.files.map(f => <li key={f}><FileText size={16} />{f}</li>)}</ul> : <p className="muted">Sənəd yoxdur</p>}</div>}
          {tab === 'diger' && (diger.length ? <div className="scroll"><table className="kx"><tbody>{diger.map(x => <tr key={x.id}><td className="nw"><Link to={'/muracietler/' + x.id}>{x.no}</Link><small>{fmt(x.date)}</small></td><td className="mz0">{x.qisa}<small>{topicAd(x.topicId)}</small></td><td><ElaqeTag a={x} /></td><td className="nw"><StatusTag s={x.status} /></td></tr>)}</tbody></table></div> : <div className="empty"><p>Başqa müraciəti yoxdur.</p></div>)}
          {tab === 'tarixce' && <ol className="tarix">{[...a.tarixce].reverse().map((h, i) => <li key={i}><b>{h.ne}</b><span>{fmt(h.date)}, {h.kim}</span></li>)}</ol>}
        </section>
      </div>
      <div className="stack">
        {evvelki.length > 0 && <Panel title="Əlaqə qərarı" sub="Sistem yalnız təklif edir, qərarı əməkdaş verir. Hər müraciətin öz nömrəsi qalır.">
          <div className="pad">
            <div className="radios">{QERAR.map(([q, iz]) => <label key={q} className={secim === q ? 'on' : ''}><input type="radio" name="q" checked={secim === q} onChange={() => setSecim(q)} /><span><b>{q}</b>{iz}</span></label>)}</div>
            {secim !== 'İlkin' && <label className="field"><span>Bağlandığı müraciət</span><select value={esas} onChange={e => setEsas(e.target.value)}>{uygun.map(x => <option key={x.id} value={x.id}>{x.no}, {fmt(x.date)}: {x.qisa}</option>)}</select><small>Əsas: eyni FİN{apps.find(x => x.id === esas)?.topicId === a.topicId && ', eyni mövzu'}{apps.find(x => x.id === esas)?.subyekt === a.subyekt && ', eyni qurum'}</small></label>}
            <button className="btn primary full" disabled={!deyisib} onClick={() => decide(a.id, secim, secim === 'İlkin' ? null : esas)}>{deyisib ? 'Qərarı yadda saxla' : 'Qərar saxlanılıb'}</button>
          </div></Panel>}
        <Panel title="Müraciət edən"><dl><dt>Ad, soyad</dt><dd>{adSoyad(p)}{p.ata && `, ${p.ata}`}</dd><dt>FİN</dt><dd><FinTag p={p} /></dd><dt>Doğum tarixi</dt><dd>{fmt(p.dogum)}</dd><dt>Ünvan</dt><dd>{[p.rayon, p.unvan].filter(Boolean).join(', ') || '—'}</dd><dt>Mobil</dt><dd>{telFmt(p.tel) || '—'}</dd><dt>E-poçt</dt><dd>{p.email || '—'}</dd></dl></Panel>
        <Panel title="Qeydiyyat məlumatları"><dl><dt>Növ</dt><dd>{a.nov}</dd><dt>Üsul</dt><dd>{a.usul}</dd><dt>Mövzu</dt><dd>{topicAd(a.topicId)}</dd><dt>Alt mövzu</dt><dd>{a.sub}</dd><dt>Şikayət olunan subyekt</dt><dd>{a.subyekt || '—'}</dd><dt>Əlaqə</dt><dd><ElaqeTag a={a} />{esasApp && <> <Link to={'/muracietler/' + esasApp.id}>{esasApp.no}</Link></>}</dd><dt>Son icra müddəti</dt><dd>{fmt(a.due)}</dd></dl></Panel>
      </div>
    </div>
    {dialoq === 'sebeb' && (viza || imza) && <SebebDialog a={a} basliq={viza ? 'Vizadan imtina' : 'Cavabı geri qaytar'} duyme={viza ? 'İmtina et' : 'Geri qaytar'} onClose={() => setDialoq('')} onSend={s => { axin(a.id, x => geriQaytar(x, (viza ?? imza)!.id, s, user), 'Cavab icraçıya qaytarıldı'); setDialoq('') }} />}
    {dialoq === 'gonder' && <YonDialog a={a} kim={user} tipler={tipler} teklif={evvelkiIcraci && !a.icraci && rehber ? `Bu vətəndaşın eyni mövzuda əvvəlki müraciətinə ${evvelkiIcraci} baxıb.` : undefined}
      ilk={[{ kime: !rehber ? (a.yon.some(y => y.kimden !== 'Vətəndaş portalı') ? '' : 'Şöbə müdiri') : !a.icraci ? evvelkiIcraci ?? '' : '', tip: a.icraci && rehber ? 'Məlumat üçün' : tipler[0] }]}
      onClose={() => setDialoq('')} onSend={d => { yonlendir(a.id, d); setDialoq('') }} />}
  </>
}
