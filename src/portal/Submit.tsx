import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Paperclip, X } from 'lucide-react'
import { Field } from '../components/ui'
import { aciq, adSoyad, useStore } from '../store'
import { NOVLER, topicAd, TOPICS } from '../data/refs'
import type { App, Nov } from '../data/types'
import { addDays, fmt, TODAY } from '../util'
import { ELAQE, merheleAd } from './data'

export default function Submit() {
  const { sessiya, personOf, portalMuraciet, gorunen, mesajYaz } = useStore()
  const p = personOf(sessiya!.personId!)
  const [adim, setAdim] = useState(0), [err, setErr] = useState<Record<string, string>>({}), [son, setSon] = useState<App | null>(null), [elave, setElave] = useState('')
  const [f, setF] = useState({ nov: '' as Nov | '', bir_il: '', mehkeme: '', topic: '', sub: '', subyekt: '', qisa: '', tarix: '', yer: '', metn: '', kim: 'Özüm', raziliq: false })
  const [files, setFiles] = useState<string[]>([])
  const up = (x: Partial<typeof f>) => { setF({ ...f, ...x }); setErr(e => { const n = { ...e }; Object.keys(x).forEach(k => delete n[k]); return n }) }
  const sik = f.nov === 'Şikayət', xeber = sik && (f.bir_il === 'Bəli' || f.mehkeme === 'Bəli')
  const oxsar = gorunen.filter(a => aciq(a) && String(a.topicId) === f.topic)
  const ireli = () => {
    const n: Record<string, string> = {}
    if (adim === 0) { if (!f.nov) n.nov = 'Birini seçin'; if (sik && !f.bir_il) n.bir_il = 'Cavab seçin'; if (sik && !f.mehkeme) n.mehkeme = 'Cavab seçin' }
    if (adim === 1) { if (!f.topic) n.topic = 'Mövzunu seçin'; if (!f.sub) n.sub = 'Alt mövzunu seçin'; if (sik && !f.subyekt.trim()) n.subyekt = 'Kimdən şikayət etdiyinizi yazın'; if (!f.qisa.trim()) n.qisa = 'Bir cümlə ilə yazın'; if (f.metn.trim().length < 30) n.metn = 'Nə baş verdiyini bir az ətraflı yazın' }
    if (adim === 2 && !f.raziliq) n.raziliq = 'Davam etmək üçün təsdiqləyin'
    setErr(n); if (Object.keys(n).length) return
    if (adim < 2) { setAdim(adim + 1); scrollTo(0, 0); return }
    const qeyd = [f.bir_il === 'Bəli' && 'Vətəndaş: pozuntudan bir ildən çox keçib', f.mehkeme === 'Bəli' && 'Vətəndaş: məhkəmə icraatı davam edir', oxsar.length > 0 && `Eyni mövzuda açıq müraciəti var: ${oxsar[0].no}`].filter(Boolean).join('. ')
    const elaveler = [f.tarix && `Hadisənin tarixi: ${fmt(f.tarix)}`, f.yer && `Yer: ${f.yer}`, f.kim !== 'Özüm' && `Kimin adından: ${f.kim}`].filter(Boolean).join('\n')
    setSon(portalMuraciet({ nov: f.nov as Nov, topicId: Number(f.topic), sub: f.sub, subyekt: f.subyekt.trim(), qisa: f.qisa.trim(), metn: f.metn.trim() + (elaveler ? '\n\n' + elaveler : ''), files }, qeyd)); scrollTo(0, 0)
  }
  if (son) return <div className="p-kart orta"><span className="p-ok"><Check size={30} /></span><h1>Müraciətiniz qəbul olundu</h1><p>Qeydiyyat nömrəniz</p><p className="p-nomre">{son.no}</p><p>Vəziyyət dəyişdikdə e-poçt və SMS ilə məlumat alacaqsınız.</p><div className="acts"><Link className="btn primary" to={'/portal/kabinet/' + son.id}>Müraciəti izlə</Link><Link className="btn" to="/portal/kabinet/muracietler">Müraciətlərim</Link></div></div>
  const secim = (k: 'bir_il' | 'mehkeme', sual: string) => <fieldset className={err[k] ? 'err' : ''}><legend>{sual}</legend><div className="p-sec2">{['Bəli', 'Xeyr'].map(v => <label key={v} className={f[k] === v ? 'on' : ''}><input type="radio" name={k} checked={f[k] === v} onChange={() => up({ [k]: v })} />{v}</label>)}</div>{err[k] && <em>{err[k]}</em>}</fieldset>

  return <div className="p-kart"><h1>Müraciət et</h1><ol className="p-adim">{['Uyğunluq', 'Müraciət', 'Yoxla və göndər'].map((s, i) => <li key={s} className={i === adim ? 'cari' : i < adim ? 'ok' : ''} aria-current={i === adim ? 'step' : undefined}>{s}</li>)}</ol>
    {adim === 0 && <><div className="p-num"><button type="button" onClick={() => up({ nov: 'Şikayət', bir_il: 'Xeyr', mehkeme: 'Xeyr', topic: '9', sub: 'Son haqq-hesabın verilməməsi', subyekt: 'İşəgötürən müəssisə', qisa: 'Son haqq-hesabım verilməyib', tarix: addDays(TODAY, -40), yer: 'Bakı şəhəri', metn: 'İşdən çıxarıldıqdan sonra son haqq-hesabım verilməyib. Müəssisəyə iki dəfə yazılı müraciət etmişəm, cavab almamışam. Hüququmun bərpasına kömək etməyinizi xahiş edirəm.' })}>Nümunə ilə doldur<span>Nümayiş üçün</span></button></div><div className="note mavi blk">Həyat və ya sağlamlıq üçün təhlükə varsa, dərhal <a href="tel:916"><b>{ELAQE.telefon}</b></a> nömrəsinə zəng edin.</div>
      <fieldset className={err.nov ? 'err' : ''}><legend>Nə göndərirsiniz?</legend><div className="radios">{NOVLER.map(n => <label key={n} className={f.nov === n ? 'on' : ''}><input type="radio" name="nov" checked={f.nov === n} onChange={() => up({ nov: n })} /><span><b>{n}</b>{{ 'Şikayət': 'Hüququm pozulub', 'Ərizə': 'Kömək və ya izah istəyirəm', 'Təklif': 'Təkmilləşdirmə təklif edirəm' }[n]}</span></label>)}</div>{err.nov && <em>{err.nov}</em>}</fieldset>
      {sik && <>{secim('bir_il', 'Pozuntudan və ya ondan xəbər tutduğunuz vaxtdan bir ildən çox keçib?')}{secim('mehkeme', 'Bu məsələ üzrə məhkəmə icraatı davam edir?')}</>}
      {xeber && <div className="note sari"><b>Bu müraciətə baxılmaya bilər.</b> Qaydalara görə bir ildən köhnə və ya məhkəmədə olan məsələlər araşdırılmır. Yenə də göndərə bilərsiniz, qərarı Aparat verir.</div>}</>}
    {adim === 1 && <div className="form two">
      <Field label="Mövzu" req err={err.topic}><select value={f.topic} onChange={e => up({ topic: e.target.value, sub: '' })}><option value="">Seçin</option>{TOPICS.map(t => <option key={t.id} value={t.id}>{t.ad}</option>)}</select></Field>
      <Field label="Alt mövzu" req err={err.sub}><select disabled={!f.topic} value={f.sub} onChange={e => up({ sub: e.target.value })}><option value="">{f.topic ? 'Seçin' : 'Əvvəlcə mövzunu seçin'}</option>{TOPICS.find(t => String(t.id) === f.topic)?.subs.map(s => <option key={s}>{s}</option>)}</select></Field>
      {oxsar.length > 0 && <div className="wide p-oxsar"><b>Bu mövzuda açıq müraciətiniz var</b><p>{oxsar[0].no}, {fmt(oxsar[0].date)}: {oxsar[0].qisa}. Vəziyyəti: {merheleAd(oxsar[0]).toLocaleLowerCase('az')}.</p><p>Eyni məsələdirsə, yeni müraciət əvəzinə ona əlavə məlumat yazın. Bu, araşdırmanı sürətləndirir.</p>
        <label className="field"><span>Əlavə məlumat</span><textarea rows={3} value={elave} onChange={e => setElave(e.target.value)} /></label><div className="acts">{elave.trim() ? <Link className="btn primary" to={'/portal/kabinet/' + oxsar[0].id} onClick={() => mesajYaz(oxsar[0].id, 'Vətəndaş', elave.trim())}>Mövcud müraciətə əlavə et</Link> : <button className="btn" disabled>Mövcud müraciətə əlavə et</button>}</div><p className="hint">Başqa məsələdirsə, aşağıda davam edin.</p></div>}
      <Field label="Kimdən şikayət edirsiniz? (qurum və ya şəxs)" req={sik} wide err={err.subyekt}><input value={f.subyekt} onChange={e => up({ subyekt: e.target.value })} /></Field>
      <Field label="Bir cümlə ilə: nə baş verib?" req wide err={err.qisa}><input maxLength={150} value={f.qisa} onChange={e => up({ qisa: e.target.value })} /></Field>
      <Field label="Nə vaxt?"><input type="date" max={TODAY} value={f.tarix} onChange={e => up({ tarix: e.target.value })} /></Field><Field label="Harada?"><input value={f.yer} onChange={e => up({ yer: e.target.value })} /></Field>
      <Field label="Ətraflı yazın" req wide err={err.metn}><textarea rows={7} value={f.metn} onChange={e => up({ metn: e.target.value })} /></Field>
      <Field label="Kimin adından müraciət edirsiniz?"><select value={f.kim} onChange={e => up({ kim: e.target.value })}>{['Özüm', 'Övladım', 'Həyat yoldaşım', 'Atam', 'Anam', 'Digər şəxs'].map(k => <option key={k}>{k}</option>)}</select></Field>
      <div className="field"><span>Sənədlər</span><label className="drop"><Paperclip size={17} />Fayl seçin<input type="file" multiple aria-label="Sənədlər" onChange={e => { const l = [...(e.target.files ?? [])].map(x => x.name); setFiles(x => [...new Set([...x, ...l])]); e.target.value = '' }} /></label></div>
      {files.length > 0 && <ul className="files wide">{files.map(x => <li key={x}>{x}<button className="ic" aria-label={x + ' faylını sil'} onClick={() => setFiles(files.filter(y => y !== x))}><X size={15} /></button></li>)}</ul>}</div>}
    {adim === 2 && <><dl><dt>Müraciət edən</dt><dd>{adSoyad(p)}, FİN {p.fin}</dd><dt>Növ</dt><dd>{f.nov}</dd><dt>Mövzu</dt><dd>{topicAd(Number(f.topic))}: {f.sub}</dd>{f.subyekt && <><dt>Şikayət olunan</dt><dd>{f.subyekt}</dd></>}<dt>Qısa məzmun</dt><dd>{f.qisa}</dd>{(f.tarix || f.yer) && <><dt>Tarix və yer</dt><dd>{[f.tarix && fmt(f.tarix), f.yer].filter(Boolean).join(', ')}</dd></>}<dt>Mətn</dt><dd className="pre">{f.metn}</dd><dt>Sənədlər</dt><dd>{files.join(', ') || 'Yoxdur'}</dd></dl>
      <label className="chk sade"><input type="checkbox" checked={f.raziliq} onChange={e => up({ raziliq: e.target.checked })} />Məlumatın doğruluğunu təsdiq edir və müraciətə baxılması üçün işlənməsinə razılıq verirəm</label>{err.raziliq && <p className="yerr" role="alert">{err.raziliq}</p>}</>}
    <div className="acts p-alt"><button className="btn primary big" onClick={ireli}>{adim === 2 ? 'Göndər' : 'Davam et'}</button>{adim > 0 && <button className="btn big" onClick={() => setAdim(adim - 1)}>Geri</button>}</div>
  </div>
}
