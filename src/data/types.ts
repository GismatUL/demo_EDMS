export type Status = 'Qeydiyyata alınıb' | 'FİN gözlənilir' | 'Baxılmadadır' | 'İcradadır' | 'Vizadadır' | 'İmzadadır' | 'İcra olunub'
export type Elaqe = 'İlkin' | 'Təkrar' | 'Dublikat' | 'Əlaqəli'
export type Nov = 'Ərizə' | 'Şikayət' | 'Təklif'

export interface Person {
  id: string
  fin: string | null
  ad: string
  soyad: string
  ata: string
  cins: 'Kişi' | 'Qadın' | ''
  dogum: string
  rayon: string
  unvan: string
  tel: string
  email: string
  verified: boolean
  /** Portal bildirişlərinin üsulu */
  bildiris?: string[]
}

export interface Hadise { date: string; kim: string; ne: string }

export type YonTip = 'İcra üçün' | 'Müştərək icra üçün' | 'Baxılma üçün' | 'Məlumat üçün' | 'Viza üçün' | 'İmza üçün'
export interface Yon {
  id: string
  kimden: string
  kime: string
  tip: YonTip
  /** Dərkənar mətni */
  qeyd: string
  /** Viza qrupu: eyni nömrə paralel, növbəti nömrə əvvəlkindən sonra */
  qrup?: number
  /** İmtina və ya geri qaytarma səbəbi */
  sebeb?: string
  date: string
  hal: 'Gözləyir' | 'Baxılıb' | 'Tanış olub' | 'İcra edilib' | 'Cavab hazırlanıb' | 'Növbədə' | 'Viza verilib' | 'İmtina edilib' | 'Ləğv edilib' | 'İmzalanıb' | 'Geri qaytarılıb' | 'Dəyişdirilib'
}

export interface Cavab {
  sablon: string
  metn: string
  netice: string
  meslehet: boolean
  kateqoriyalar: string[]
  subyekt: string
  /** İllik məruzəyə daxil edilsin */
  meruze: boolean
  usul: string
  files: string[]
  /** Eyni cavabla bağlanan digər müraciətlər, hər birinin öz nəticəsi ilə */
  hamcinin: { appId: string; netice: string }[]
  /** Vizaya göndərilmiş mətnlər */
  versiyalar: { metn: string; tarix: string }[]
  yazan: string
  tarix: string
}

export interface App {
  id: string
  no: string
  personId: string
  date: string
  nov: Nov
  usul: string
  topicId: number
  sub: string
  subyekt: string
  qisa: string
  metn: string
  status: Status
  due: string
  icraci: string
  elaqe: Elaqe
  /** Təkrar/dublikat müraciətin bağlandığı əsas müraciət */
  esasId: string | null
  files: string[]
  tarixce: Hadise[]
  yon: Yon[]
  nezaret: boolean
  imzalayan: string
  cavab?: Cavab
  /** Cavab başqa müraciətlə birlikdə verilirsə, həmin əsas müraciət */
  cavabId?: string
  /** Müraciəti göndərən portal hesabının e-poçtu */
  hesab?: string
  yazisma?: { kimden: 'Vətəndaş' | 'Aparat'; metn: string; tarix: string }[]
}

export interface PortalSorgu {
  id: string
  nov: 'İnformasiya sorğusu' | 'Qəbula yazılma'
  altnov?: string
  merkez?: string
  gun?: string
  saat?: string
  metn: string
  personId: string
  email: string
  tarix: string
  status: 'Gözləyir' | 'Təsdiqlənib' | 'Cavablandırılıb' | 'İmtina edilib'
  cavab?: string
}

export type MailState = 'yeni' | 'FİN sorğusu göndərilib' | 'qeydiyyatda' | 'müraciət deyil'

export interface Mail {
  id: string
  from: string
  fromName: string
  subject: string
  date: string
  saat: string
  body: string
  files: string[]
  /** Mətndə işarələnən, sistemin tapdığı məlumat */
  tapilan: { ad?: string; soyad?: string; ata?: string; fin?: string; tel?: string; rayon?: string }
  teklif: { nov: Nov; topicId: number; sub: string; subyekt: string; qisa: string; eminlik: number }
  personId: string | null
  /** Mətn oxşarlığı olan müraciət və faiz */
  oxsar: { appId: string; faiz: number } | null
  state: MailState
  appId?: string
}
