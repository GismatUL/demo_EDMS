import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, Plus, X } from 'lucide-react'
import type { App, Yon, YonTip } from '../data/types'
import { EMEKDASLAR, RAHBARLER } from '../data/refs'
import { bosDraft, GONDERILME, vizaYoxla, yoxla, type Setir, type VizaDraft, type YonDraft } from '../routing'
import { fmt, TODAY } from '../util'

const SABLON = ['Baxılıb qanunvericiliyə uyğun cavab hazırlansın.', 'Əvvəlki müraciətlərlə birlikdə araşdırılsın.', 'Aidiyyəti quruma sorğu göndərilsin.']

export function YonForm({ d, set, kim, tipler }: { d: YonDraft; set: (d: YonDraft) => void; kim: string; tipler: YonTip[] }) {
  const up = (i: number, p: Partial<Setir>) => set({ ...d, setirler: d.setirler.map((s, k) => k === i ? { ...s, ...p } : s) })
  const icra = d.setirler.some(s => s.tip === 'İcra üçün')
  return <div className="yf">
    {d.setirler.map((s, i) => <div className="yf-s" key={i}>
      <select aria-label={`${i + 1}. şəxs`} value={s.kime} onChange={e => up(i, { kime: e.target.value })}><option value="">Şəxsi seçin</option>
        {EMEKDASLAR.map(g => <optgroup key={g.qrup} label={g.qrup}>{g.adlar.filter(x => x !== kim).map(x => <option key={x}>{x}</option>)}</optgroup>)}</select>
      <select aria-label={`${i + 1}. göndərilmə növü`} value={s.tip} onChange={e => up(i, { tip: e.target.value as YonTip })}>{tipler.map(t => <option key={t}>{t}</option>)}</select>
      <button type="button" className="ic" aria-label={`${i + 1}. sətri sil`} onClick={() => set({ ...d, setirler: d.setirler.filter((_, k) => k !== i) })}><X size={17} /></button>
      <small>{GONDERILME.find(g => g[0] === s.tip)?.[1]}</small></div>)}
    <div><button type="button" className="btn small" onClick={() => set({ ...d, setirler: [...d.setirler, { kime: '', tip: icra && tipler.includes('Müştərək icra üçün') ? 'Müştərək icra üçün' : tipler[0] }] })}><Plus size={15} />Şəxs əlavə et</button></div>
    {d.setirler.length > 0 && <>
      <label className="field"><span>Dərkənar</span><textarea rows={3} value={d.qeyd} onChange={e => set({ ...d, qeyd: e.target.value })} /></label>
      <div className="sablon">{SABLON.map(s => <button type="button" key={s} onClick={() => set({ ...d, qeyd: s })}>{s}</button>)}</div>
      <div className="yf-a">{icra && <label className="field"><span>İcra müddəti <b>*</b></span><input type="date" min={TODAY} value={d.due} onChange={e => set({ ...d, due: e.target.value })} /></label>}
        <label className="chk"><input type="checkbox" checked={d.nezaret} onChange={e => set({ ...d, nezaret: e.target.checked })} />Nəzarətə götürülsün</label></div></>}
  </div>
}

function Dialoq({ basliq, alt, err, duyme, onClose, onOk, children }: { basliq: string; alt: string; err: string; duyme: string; onClose: () => void; onOk: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current?.showModal() }, [])
  return <dialog ref={ref} onClose={onClose} aria-label={basliq}>
    <form onSubmit={e => { e.preventDefault(); onOk() }}>
      <header><div><h2>{basliq}</h2><p>{alt}</p></div><button type="button" className="ic" aria-label="Bağla" onClick={() => ref.current?.close()}><X size={19} /></button></header>
      {children}
      {err && <p className="yerr" role="alert">{err}</p>}
      <footer><button className="btn primary">{duyme}</button><button type="button" className="btn" onClick={() => ref.current?.close()}>Ləğv et</button></footer>
    </form></dialog>
}

export function VizaDialog({ a, kim, onClose, onSend }: { a: App; kim: string; onClose: () => void; onSend: (d: VizaDraft) => void }) {
  const evvel = a.yon.filter(y => y.tip === 'Viza üçün'), sonSiyahi = new Map(evvel.map(y => [y.kime, y.qrup ?? 1]))
  const [d, setD] = useState<VizaDraft>({ vizalar: sonSiyahi.size ? [...sonSiyahi].map(([kime, qrup]) => ({ kime, qrup })) : [{ kime: 'Şöbə müdiri', qrup: 1 }], imzalayan: a.imzalayan || 'Ombudsman' })
  const [err, setErr] = useState('')
  const set = (x: VizaDraft) => { setD(x); setErr('') }
  const up = (i: number, p: Partial<VizaDraft['vizalar'][0]>) => set({ ...d, vizalar: d.vizalar.map((v, k) => k === i ? { ...v, ...p } : v) })
  return <Dialoq basliq="Cavabı vizaya göndər" alt={`${a.no}, göndərən: ${kim}`} err={err} duyme="Vizaya göndər" onClose={onClose} onOk={() => { const x = vizaYoxla(d); setErr(x); if (!x) onSend(d) }}>
    <div className="yf">
      <div className="vz bas"><span>Məsul şəxs</span><span>Qrup nömrəsi</span></div>
      {d.vizalar.map((v, i) => <div className="vz" key={i}>
        <select aria-label={`${i + 1}. məsul şəxs`} value={v.kime} onChange={e => up(i, { kime: e.target.value })}><option value="">Şəxsi seçin</option>{EMEKDASLAR.map(g => <optgroup key={g.qrup} label={g.qrup}>{g.adlar.filter(x => x !== kim).map(x => <option key={x}>{x}</option>)}</optgroup>)}</select>
        <input type="number" min={1} max={20} aria-label={`${i + 1}. qrup nömrəsi`} value={v.qrup || ''} onChange={e => up(i, { qrup: Number(e.target.value) })} />
        <button type="button" className="ic" aria-label={`${i + 1}. vizanı sil`} onClick={() => set({ ...d, vizalar: d.vizalar.filter((_, k) => k !== i) })}><X size={17} /></button></div>)}
      <div><button type="button" className="btn small" onClick={() => set({ ...d, vizalar: [...d.vizalar, { kime: '', qrup: Math.max(0, ...d.vizalar.map(v => v.qrup)) + 1 }] })}><Plus size={15} />Viza əlavə et</button></div>
      <p className="hint">Eyni qrup nömrəsi olanlar eyni vaxtda baxır. Növbəti qrup əvvəlki qrupun hamısı viza verdikdən sonra başlayır.</p>
      <label className="field"><span>İmza edən şəxs <b>*</b></span><select value={d.imzalayan} onChange={e => set({ ...d, imzalayan: e.target.value })}>{RAHBARLER.map(r => <option key={r}>{r}</option>)}</select><small>Bütün vizalardan sonra cavab avtomatik bu şəxsə gedir</small></label>
    </div></Dialoq>
}

export function SebebDialog({ a, basliq, duyme, onClose, onSend }: { a: App; basliq: string; duyme: string; onClose: () => void; onSend: (s: string) => void }) {
  const [s, setS] = useState(''), [err, setErr] = useState('')
  return <Dialoq basliq={basliq} alt={`${a.no}, icraçıya qayıdacaq: ${a.icraci}`} err={err} duyme={duyme} onClose={onClose} onOk={() => s.trim() ? onSend(s.trim()) : setErr('Səbəbi yazın')}>
    <label className="field"><span>Səbəb <b>*</b></span><textarea rows={4} value={s} onChange={e => { setS(e.target.value); setErr('') }} /></label></Dialoq>
}

export function YonDialog({ a, kim, tipler, ilk, teklif, onClose, onSend }: { a: App; kim: string; tipler: YonTip[]; ilk: Setir[]; teklif?: string; onClose: () => void; onSend: (d: YonDraft) => void }) {
  const [d, setD] = useState<YonDraft>({ ...bosDraft(a.due < TODAY ? TODAY : a.due), setirler: ilk, nezaret: a.nezaret })
  const [err, setErr] = useState('')
  return <Dialoq basliq="Müraciəti göndər" alt={`${a.no}, göndərən: ${kim}`} err={err} duyme="Göndər" onClose={onClose} onOk={() => { const x = yoxla(d, a.icraci); setErr(x); if (!x) onSend(d) }}>
      {teklif && <p className="note mavi">{teklif}</p>}
      <YonForm d={d} set={x => { setD(x); setErr('') }} kim={kim} tipler={tipler} />
    </Dialoq>
}

export function YonYolu({ l, kim }: { l: Yon[]; kim: string }) {
  if (!l.length) return <p className="pad hint">Müraciət hələ heç kimə göndərilməyib.</p>
  return <ol className="yol">{l.map(y => <li key={y.id} className={y.hal === 'Gözləyir' ? 'g' : y.hal === 'Növbədə' || y.hal === 'Ləğv edilib' || y.hal === 'Dəyişdirilib' ? 'n' : y.sebeb ? 'x' : ''}>
    <div><span>{y.kimden}</span><ArrowRight size={15} /><b>{y.kime}{y.kime === kim && ' (siz)'}</b><span className={'yt ' + (y.tip === 'İcra üçün' ? 'esas' : '')}>{y.tip}{y.qrup ? `, qrup ${y.qrup}` : ''}</span><em>{y.hal}</em></div>
    {y.qeyd && <p>{y.qeyd}</p>}{y.sebeb && <p className="sbb">Səbəb: {y.sebeb}</p>}<small>{fmt(y.date)}</small></li>)}</ol>
}
