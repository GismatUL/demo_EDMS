import type { App, Status } from '../data/types'

// Mənbə: ombudsman.az (contact, information-request, faq, elaqe səhifələri), 22.12.2026
export const ELAQE = { telefon: '916', unvan: 'Bakı şəhəri, AZ1000, Üzeyir Hacıbəyli küçəsi 80, Hökumət Evi', saat: 'Bazar ertəsi – cümə, 09:00–18:00', email: 'apparat@ombudsman.az' }
export const MERKEZLER = ['Vətəndaşların Qəbul Mərkəzi (Bakı)', 'Qərb Regional Mərkəzi', 'Şimal-Qərb Regional Mərkəzi', 'Şimal Regional Mərkəzi', 'Cənub Regional Mərkəzi', 'Naxçıvan Regional Mərkəzi']
export const BAXILMIR = [
  'Pozuntudan və ya ondan xəbər tutduğunuz vaxtdan bir ildən çox keçibsə',
  'Məsələ üzrə məhkəmə icraatı davam edirsə',
  'Müraciət anonimdirsə (kifayət qədər sübutla əsaslandırılan hallar istisnadır)',
  'Təkrar müraciətdə yeni fakt, məlumat və ya sübut yoxdursa',
  'Məsələ Ombudsmanın səlahiyyətinə aid deyilsə',
]
export const MERHELE = ['Qəbul olundu', 'Araşdırılır', 'Cavab hazırlanır', 'Cavab verildi']
const M: Record<Status, number> = { 'Qeydiyyata alınıb': 0, 'FİN gözlənilir': 0, 'Baxılmadadır': 1, 'İcradadır': 1, 'Vizadadır': 2, 'İmzadadır': 2, 'İcra olunub': 3 }
/** Vətəndaşa daxili marşrut, viza və əməkdaş adları göstərilmir. */
export const merhele = (a: App) => M[a.status]
export const merheleAd = (a: App) => a.status === 'FİN gözlənilir' ? 'Məlumat gözlənilir' : MERHELE[merhele(a)]
export const izah = (a: App) => a.status === 'FİN gözlənilir' ? 'Müraciətə baxılması üçün şəxsi məlumatlarınızı tamamlayın.' : ['Müraciətiniz qeydiyyata alınıb və baxılmaq üçün göndərilir.', 'Müraciətiniz araşdırılır. Əlavə məlumat lazım olarsa, burada sizə yazılacaq.', 'Araşdırma başa çatıb, rəsmi cavab hazırlanır.', 'Rəsmi cavab aşağıdadır.'][merhele(a)]

export const mesajGozleyir = (a: App) => a.status !== 'İcra olunub' && a.yazisma?.at(-1)?.kimden === 'Aparat'
export interface Bildiris { appId: string; qisa: string; tarix: string; metn: string; nov: 'qebul' | 'mesaj' | 'cavab' }
/** Bildirişlər yalnız vətəndaşa açıq hadisələrdən yığılır, daxili tarixçədən deyil. */
export const bildirisler = (l: App[]): Bildiris[] => l.flatMap((a): Bildiris[] => {
  const x = { appId: a.id, qisa: a.qisa }
  return [
    { ...x, tarix: a.date, metn: 'Müraciətiniz qeydiyyata alındı', nov: 'qebul' },
    ...(a.yazisma ?? []).filter(y => y.kimden === 'Aparat').map((y): Bildiris => ({ ...x, tarix: y.tarix, metn: 'Aparatdan yeni mesaj', nov: 'mesaj' })),
    ...(a.status === 'İcra olunub' ? [{ ...x, tarix: a.cavab?.tarix ?? a.date, metn: 'Rəsmi cavab verildi', nov: 'cavab' as const }] : []),
  ]
}).reverse().sort((a, b) => b.tarix.localeCompare(a.tarix))
