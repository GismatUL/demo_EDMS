import type { App, Status, Yon, YonTip } from './data/types'
import { addDays, fmt, TODAY } from './util'

/** Mövcud sistemdəki göndərilmə növləri (SendTypeId 1, 2, 27, 3) */
export const GONDERILME: [YonTip, string][] = [
  ['Baxılma üçün', 'Rəhbər baxır və dərkənar yazır'],
  ['İcra üçün', 'Əsas icraçı, yalnız bir nəfər'],
  ['Müştərək icra üçün', 'Əsas icraçıya kömək edir'],
  ['Məlumat üçün', 'Yalnız tanış olur'],
]
export interface Setir { kime: string; tip: YonTip }
export interface YonDraft { setirler: Setir[]; qeyd: string; due: string; nezaret: boolean }
export const bosDraft = (due = addDays(TODAY, 30)): YonDraft => ({ setirler: [], qeyd: '', due, nezaret: false })
export const gozleyen = (a: App, kim: string) => a.yon.filter(y => y.kime === kim && y.hal === 'Gözləyir')

export function yoxla(d: YonDraft, movcudIcraci: string): string {
  if (!d.setirler.length) return 'Ən azı bir şəxs əlavə edin'
  if (d.setirler.some(s => !s.kime)) return 'Hər sətirdə şəxsi seçin'
  if (new Set(d.setirler.map(s => s.kime)).size !== d.setirler.length) return 'Eyni şəxs iki dəfə seçilib'
  const n = d.setirler.filter(s => s.tip === 'İcra üçün').length
  if (n > 1 || (!n && !movcudIcraci && d.setirler.some(s => s.tip === 'Müştərək icra üçün'))) return '1 şəxsə "İcra üçün" ünvanlanmalıdır'
  if (n && !d.due) return 'İcra müddətini daxil edin'
  if (n && d.due < TODAY) return 'İcra müddəti dərkənar tarixindən əvvəl ola bilməz'
  return ''
}

/** Göndərişi müraciətə tətbiq edir: yeni status, icraçı, müddət və tarixçə. */
export function gonder(a: App, d: YonDraft, kimden: string): App {
  const icra = d.setirler.find(s => s.tip === 'İcra üçün')
  const yeni: Yon[] = d.setirler.map((s, i) => ({ id: `${a.id}-${a.yon.length + i}`, kimden, kime: s.kime, tip: s.tip, qeyd: d.qeyd.trim(), date: TODAY, hal: 'Gözləyir' }))
  const kohne = a.yon.map(y => y.hal !== 'Gözləyir' ? y
    : y.kime === kimden && y.tip === 'Baxılma üçün' ? { ...y, hal: 'Baxılıb' as const }
      : icra && y.tip === 'İcra üçün' ? { ...y, hal: 'Dəyişdirilib' as const } : y)
  let status: Status = a.status
  if (a.status !== 'FİN gözlənilir') {
    if (icra) status = 'İcradadır'
    else if (a.status === 'Qeydiyyata alınıb' && d.setirler.some(s => s.tip === 'Baxılma üçün')) status = 'Baxılmadadır'
  }
  return {
    ...a, status, yon: [...kohne, ...yeni], icraci: icra?.kime ?? a.icraci, due: icra ? d.due : a.due, nezaret: a.nezaret || d.nezaret,
    tarixce: [...a.tarixce, ...d.setirler.map(s => ({ date: TODAY, kim: kimden, ne: `${s.tip} göndərildi: ${s.kime}${s.tip === 'İcra üçün' ? `, müddət ${fmt(d.due)}` : ''}` })),
      ...(d.nezaret && !a.nezaret ? [{ date: TODAY, kim: kimden, ne: 'Nəzarətə götürüldü' }] : [])],
  }
}

export interface VizaSetir { kime: string; qrup: number }
export interface VizaDraft { vizalar: VizaSetir[]; imzalayan: string }

export function vizaYoxla(d: VizaDraft): string {
  if (!d.vizalar.length) return 'Ən azı bir viza verən şəxs əlavə edin'
  if (d.vizalar.some(v => !v.kime)) return 'Hər sətirdə məsul şəxsi seçin'
  if (d.vizalar.some(v => !Number.isInteger(v.qrup) || v.qrup < 1)) return 'Qrup nömrəsi 1 və ya daha böyük tam ədəd olmalıdır'
  if (new Set(d.vizalar.map(v => v.kime)).size !== d.vizalar.length) return 'Eyni şəxs iki dəfə seçilib'
  if (!d.imzalayan) return 'İmza edən şəxsi seçin'
  if (d.vizalar.some(v => v.kime === d.imzalayan)) return 'İmza edən şəxs viza siyahısında ola bilməz'
  return ''
}
const qeydEt = (a: App, kim: string, ne: string) => [...a.tarixce, { date: TODAY, kim, ne }]
const deyis = (l: Yon[], uygun: (y: Yon) => boolean, p: Partial<Yon>) => l.map(y => uygun(y) ? { ...y, ...p } : y)

/** Növbəti viza qrupunu açır; qrup qalmayıbsa, cavabı imzaya göndərir. */
function irelile(a: App): App {
  if (a.yon.some(y => y.tip === 'Viza üçün' && y.hal === 'Gözləyir')) return a
  const novbe = a.yon.filter(y => y.hal === 'Növbədə').map(y => y.qrup!)
  if (novbe.length) { const q = Math.min(...novbe); return { ...a, yon: deyis(a.yon, y => y.hal === 'Növbədə' && y.qrup === q, { hal: 'Gözləyir', date: TODAY }) } }
  return {
    ...a, status: 'İmzadadır', tarixce: qeydEt(a, 'Sistem', `Vizalar tamamlandı, imzaya göndərildi: ${a.imzalayan}`),
    yon: [...a.yon, { id: `${a.id}-${a.yon.length}`, kimden: a.icraci, kime: a.imzalayan, tip: 'İmza üçün', qeyd: '', date: TODAY, hal: 'Gözləyir' }],
  }
}
export const vizayaGonder = (a: App, d: VizaDraft, kim: string): App => irelile({
  ...a, status: 'Vizadadır', imzalayan: d.imzalayan,
  yon: [...deyis(a.yon, y => y.tip === 'İcra üçün' && y.hal === 'Gözləyir', { hal: 'Cavab hazırlanıb' }),
    ...[...d.vizalar].sort((x, y) => x.qrup - y.qrup).map((v, i): Yon => ({ id: `${a.id}-${a.yon.length + i}`, kimden: kim, kime: v.kime, tip: 'Viza üçün', qrup: v.qrup, qeyd: '', date: TODAY, hal: 'Növbədə' }))],
  tarixce: qeydEt(a, kim, `Cavab vizaya göndərildi: ${d.vizalar.map(v => v.kime).join(', ')}`),
})
export const vizaVer = (a: App, id: string, kim: string): App =>
  irelile({ ...a, yon: deyis(a.yon, y => y.id === id, { hal: 'Viza verilib' }), tarixce: qeydEt(a, kim, 'Viza verildi') })

/** Vizadan imtina və ya imzadan geri qaytarma: cavab səbəbi ilə icraçıya qayıdır, qalan vizalar ləğv olunur. */
export function geriQaytar(a: App, id: string, sebeb: string, kim: string): App {
  const viza = a.yon.find(y => y.id === id)?.tip === 'Viza üçün'
  return {
    ...a, status: 'İcradadır', tarixce: qeydEt(a, kim, `${viza ? 'Vizadan imtina edildi' : 'İmzadan geri qaytarıldı'}: ${sebeb}`),
    yon: a.yon.map(y => y.id === id ? { ...y, hal: viza ? 'İmtina edilib' : 'Geri qaytarılıb', sebeb }
      : y.tip === 'Viza üçün' && (y.hal === 'Gözləyir' || y.hal === 'Növbədə') ? { ...y, hal: 'Ləğv edilib' }
        : y.tip === 'İcra üçün' && y.hal === 'Cavab hazırlanıb' ? { ...y, hal: 'Gözləyir' } : y),
  }
}
export const imzala = (a: App, id: string, kim: string): App => ({
  ...a, status: 'İcra olunub', tarixce: qeydEt(a, kim, 'Cavab imzalandı, müraciət bağlandı'),
  yon: a.yon.map(y => y.id === id ? { ...y, hal: 'İmzalanıb' } : y.tip === 'İcra üçün' && y.hal === 'Cavab hazırlanıb' ? { ...y, hal: 'İcra edilib' } : y),
})
