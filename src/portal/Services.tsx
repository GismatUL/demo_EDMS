import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Field } from '../components/ui'
import { useStore } from '../store'
import { addDays, fmtUzun, TODAY } from '../util'
import { ELAQE, MERKEZLER } from './data'

export function InfoRequest() {
  const { sorguYarat } = useStore(), nav = useNavigate()
  const [nov, setNov] = useState('Ümumi məlumat'), [metn, setMetn] = useState(''), [err, setErr] = useState('')
  const yolla = (e: FormEvent) => { e.preventDefault(); if (metn.trim().length < 15) return setErr('Hansı məlumatı istədiyinizi yazın'); sorguYarat({ nov: 'İnformasiya sorğusu', altnov: nov, metn: metn.trim() }); nav('/portal/kabinet/sorgular') }
  return <form className="p-kart" onSubmit={yolla}><h1>İnformasiya sorğusu</h1><p>Hüququnuz pozulubsa, bunun əvəzinə müraciət göndərin.</p>
    <fieldset><legend>Məlumatın növü</legend><div className="p-sec2">{['Ümumi məlumat', 'Fərdi məlumat'].map(v => <label key={v} className={nov === v ? 'on' : ''}><input type="radio" name="n" checked={nov === v} onChange={() => setNov(v)} />{v}</label>)}</div></fieldset>
    <Field label="Sorğunun mətni" req err={err}><textarea rows={6} value={metn} onChange={e => { setMetn(e.target.value); setErr('') }} /></Field><button className="btn primary big">Sorğunu göndər</button></form>
}

const SAATLAR = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00']
const isGunu = (s: string) => ![0, 6].includes(new Date(s + 'T12:00:00').getDay())

export function Visit() {
  const { sorguYarat, sorgular } = useStore(), nav = useNavigate()
  const gunler = Array.from({ length: 21 }, (_, i) => addDays(TODAY, i + 1)).filter(isGunu).slice(0, 10)
  const [merkez, setMerkez] = useState(MERKEZLER[0]), [gun, setGun] = useState(gunler[0]), [saat, setSaat] = useState(''), [metn, setMetn] = useState(''), [err, setErr] = useState<Record<string, string>>({})
  const dolu = (s: string) => sorgular.some(x => x.nov === 'Qəbula yazılma' && x.status !== 'İmtina edilib' && x.merkez === merkez && x.gun === gun && x.saat === s)
  const yolla = (e: FormEvent) => { e.preventDefault(); const n: Record<string, string> = {}; if (!saat || dolu(saat)) n.saat = 'Boş saat seçin'; if (!metn.trim()) n.metn = 'Görüşün mövzusunu yazın'; setErr(n); if (Object.keys(n).length) return; sorguYarat({ nov: 'Qəbula yazılma', merkez, gun, saat, metn: metn.trim() }); nav('/portal/kabinet/sorgular') }
  return <form className="p-kart" onSubmit={yolla}><h1>Qəbula yazıl</h1><p>Vaxt Aparat təsdiqlədikdən sonra qüvvəyə minir. Bakıda qəbul: {ELAQE.saat.toLocaleLowerCase('az')}.</p>
    <div className="form two"><Field label="Mərkəz" req><select value={merkez} onChange={e => { setMerkez(e.target.value); setSaat('') }}>{MERKEZLER.map(m => <option key={m}>{m}</option>)}</select></Field><Field label="Gün" req><select value={gun} onChange={e => { setGun(e.target.value); setSaat('') }}>{gunler.map(g => <option key={g} value={g}>{fmtUzun(g)}</option>)}</select></Field></div>
    <fieldset className={err.saat ? 'err' : ''}><legend>Saat</legend><div className="p-saat">{SAATLAR.map(s => <button type="button" key={s} disabled={dolu(s)} aria-pressed={saat === s} onClick={() => { setSaat(s); setErr({ ...err, saat: '' }) }}>{s}</button>)}</div>{err.saat && <em>{err.saat}</em>}</fieldset>
    <Field label="Görüşün mövzusu" req err={err.metn}><textarea rows={3} value={metn} onChange={e => { setMetn(e.target.value); setErr({ ...err, metn: '' }) }} /></Field><button className="btn primary big">Qəbula yazıl</button></form>
}
