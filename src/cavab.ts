import type { App, Cavab, Person } from './data/types'
import { vizayaGonder, type VizaDraft } from './routing'
import { TODAY } from './util'

export const NETICELER = ['Müsbət həll olunub', 'Qismən həll olunub', 'Müvafiq izah verilib', 'Tabeli qurumlara göndərilib', 'İzahı verilib', 'İşə alınıb', 'Göndərilən sənədlə bağlanıb', 'Dövlət proqramlarında icrası nəzərdə tutulub', 'Baxılmamış saxlanılıb', 'Baxılmaq üçün aidiyyəti üzrə göndərilib', 'Rədd edildi (əsassız sayıldı)', 'Şikayətə baxılmasından imtina edildi', 'Hüquqi məsləhət verildi', 'Hüquq pozuntusu aşkar edilmədi', 'İcraat prosesində imtina edildi', 'Vəsatət verildi', 'İmtina edildi']
export const GONDERME = ['E-mail', 'Poçtla', 'Birbaşa', 'Sürətli poçt (kuryer)', 'Faksla', 'Elektron portal (İESD)', 'RSD']

export const ataAdi = (p: Person) => p.ata ? `${p.ata} ${p.cins === 'Qadın' ? 'qızı' : 'oğlu'}` : ''
const kecid = (a: App) => `"${a.qisa}" mövzusunda müraciətinizə Ombudsman Aparatında baxılmışdır.`
const son = 'Əlavə sualınız yaranarsa, Aparata yenidən müraciət edə bilərsiniz.'

/** Kvadrat mötərizədəki yerlər doldurulmadan cavab vizaya göndərilmir. Mətnlər nümunədir. */
export const SABLONLAR: { ad: string; netice: string; metn: (a: App) => string }[] = [
  { ad: 'Müsbət həll', netice: 'Müsbət həll olunub', metn: a => `${kecid(a)}\n\nAparatın sorğusu əsasında aidiyyəti qurum (${a.subyekt || 'qurumun adı'}) məsələni araşdırmış və hüququnuz bərpa edilmişdir. Görülmüş tədbir: [görülmüş tədbiri yazın].\n\n${son}` },
  { ad: 'İzah verilməsi', netice: 'Müvafiq izah verilib', metn: a => `${kecid(a)}\n\nAraşdırma nəticəsində müəyyən edilmişdir ki, [araşdırmanın nəticəsini yazın].\n\nQanunvericiliyə əsasən, [hüquqi əsası göstərin].\n\n${son}` },
  { ad: 'Aidiyyəti quruma göndərilmə', netice: 'Baxılmaq üçün aidiyyəti üzrə göndərilib', metn: a => `${kecid(a)}\n\nMəsələnin həlli aşağıdakı qurumun səlahiyyətinə aid olduğundan müraciətiniz ora göndərilmişdir: ${a.subyekt || '[qurumun adını yazın]'}.\n\nBaxılmanın nəticəsi barədə Sizə həmin qurum tərəfindən məlumat veriləcək.` },
  { ad: 'Pozuntu aşkar edilməyib', netice: 'Hüquq pozuntusu aşkar edilmədi', metn: a => `${kecid(a)}\n\nToplanmış sənədlər və qurumun izahatı araşdırılmış, hüquqlarınızın pozulması halı aşkar edilməmişdir. Əsas: [əsaslandırmanı yazın].\n\n${son}` },
]
export const bosluqlar = (m: string) => m.match(/\[[^\]\n]+\]/g) ?? []

export const yeniCavab = (a: App, p: Person, yazan: string): Cavab => ({
  sablon: '', metn: '', netice: '', meslehet: false, kateqoriyalar: [], subyekt: a.subyekt, meruze: false,
  usul: a.usul === 'E-mail' && p.email ? 'E-mail' : 'Poçtla', files: [], hamcinin: [], versiyalar: [], yazan, tarix: TODAY,
})
/** Eyni vətəndaşın eyni icraçıda olan açıq müraciətləri: bir cavabla bağlana bilər */
export const birlikde = (a: App, apps: App[]) => apps.filter(x => x.id !== a.id && x.personId === a.personId && x.status === 'İcradadır' && x.icraci === a.icraci && !x.cavabId)
  .sort((x, y) => Number(y.topicId === a.topicId) - Number(x.topicId === a.topicId) || y.date.localeCompare(x.date))

export function cavabYoxla(a: App, c: Cavab, p: Person): Record<string, string> {
  const n: Record<string, string> = {}, b = bosluqlar(c.metn)
  if (!c.metn.trim()) n.metn = 'Cavabın mətnini yazın'
  else if (b.length) n.metn = `Mətndə doldurulmamış yer var: ${b.join(', ')}`
  if (!c.netice) n.netice = 'Nəticəni seçin'
  if (a.nov === 'Şikayət') {
    if (!c.kateqoriyalar.length) n.kateqoriyalar = 'Şikayət üçün ən azı bir hüquqi kateqoriya seçin'
    if (!c.subyekt.trim()) n.subyekt = 'Şikayət olunan subyekti yazın'
  }
  if (c.usul === 'E-mail' && !p.email) n.usul = 'Vətəndaşın e-poçt ünvanı yoxdur, başqa üsul seçin'
  if (c.usul === 'Poçtla' && !p.unvan) n.usul = 'Vətəndaşın ünvanı yoxdur, başqa üsul seçin'
  if (c.hamcinin.some(h => !h.netice)) n.hamcinin = 'Seçilmiş hər müraciət üçün nəticə göstərin'
  return n
}
/** Göndərilən mətn versiya kimi saxlanılır; mətn dəyişməyibsə, yeni versiya yaranmır. */
export function cavabGonder(a: App, d: VizaDraft, kim: string): App {
  const c = a.cavab!, son = c.versiyalar.at(-1)
  const versiyalar = son?.metn === c.metn ? c.versiyalar : [...c.versiyalar, { metn: c.metn, tarix: TODAY }]
  return vizayaGonder({ ...a, cavab: { ...c, versiyalar, yazan: kim, tarix: TODAY } }, d, kim)
}
/** Birlikdə cavablandırılan müraciətlərin vəziyyətini əsas müraciətə uyğunlaşdırır. */
export function sinxron(apps: App[], a: App): App[] {
  const h = a.cavab?.hamcinin ?? []
  if (!h.length) return apps
  const qayidib = a.status === 'İcradadır', bagli = a.status === 'İcra olunub'
  return apps.map(x => {
    if (!h.some(y => y.appId === x.id) || (x.cavabId && x.cavabId !== a.id) || (!x.cavabId && qayidib) || (x.cavabId === a.id && x.status === a.status)) return x
    const ne = qayidib ? `Birgə cavab icraçıya qaytarıldı: ${a.no}` : bagli ? `Birgə cavab imzalandı, müraciət bağlandı: ${a.no}` : x.cavabId ? `Birgə cavabın statusu: ${a.status}` : `Birgə cavaba əlavə edildi: ${a.no}`
    return {
      ...x, status: a.status, cavabId: qayidib ? undefined : a.id, tarixce: [...x.tarixce, { date: TODAY, kim: 'Sistem', ne }],
      yon: x.yon.map(y => y.tip !== 'İcra üçün' || !['Gözləyir', 'Cavab hazırlanıb'].includes(y.hal) ? y : { ...y, hal: qayidib ? 'Gözləyir' : bagli ? 'İcra edilib' : 'Cavab hazırlanıb' }),
    }
  })
}
