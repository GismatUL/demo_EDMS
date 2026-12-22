import type { App, Elaqe, Mail, Nov, Person, Status, Yon } from './types'
import { ICRACILAR, RAYONLAR, TOPICS } from './refs'
import { SABLONLAR } from '../cavab'
import { HUQUQLAR } from './huquq'
import { addDays, TODAY } from '../util'
import { TEST_USER } from './testUser'
import { KODLAR } from '../tel'

// Bütün şəxslər, FİN-lər, nömrələr və müraciətlər uydurmadır (test istifadəçisi üçün bax: testUser.ts).
let s = 20261222
const rnd = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296 }
const pick = <T,>(a: readonly T[]) => a[Math.floor(rnd() * a.length)]

const KISI = ['Kamran', 'Elçin', 'Rauf', 'Tural', 'Vüqar', 'Əli', 'Samir', 'Natiq', 'İlqar', 'Orxan', 'Zaur', 'Fərid']
const QADIN = ['Sevinc', 'Günel', 'Aynur', 'Lalə', 'Nərgiz', 'Şəbnəm', 'Ülviyyə', 'Təranə', 'Könül', 'Pərvanə']
const SOYAD = ['Əsgərov', 'İsmayılov', 'Quliyev', 'Hüseynov', 'Cəfərov', 'Rzayev', 'Abbasov', 'Səfərov', 'Kərimov', 'Nağıyev', 'Şirinov', 'Mustafayev']
const ATA = ['Rəşid', 'Əhməd', 'Məmməd', 'Tofiq', 'Yusif', 'Akif', 'Ramiz', 'Sabir']
const HERF = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789'

const person = (i: number, o: Partial<Person> = {}): Person => {
  const q = i % 2 === 1
  const fin = Array.from({ length: 7 }, () => HERF[Math.floor(rnd() * HERF.length)]).join('')
  return {
    id: 'p' + i, fin, ad: pick(q ? QADIN : KISI), soyad: pick(SOYAD) + (q ? 'a' : ''), ata: pick(ATA),
    cins: q ? 'Qadın' : 'Kişi',
    dogum: `${1950 + Math.floor(rnd() * 50)}-${String(1 + Math.floor(rnd() * 12)).padStart(2, '0')}-${String(1 + Math.floor(rnd() * 28)).padStart(2, '0')}`,
    rayon: pick(RAYONLAR), unvan: `Nümunə küç., ev ${1 + Math.floor(rnd() * 90)}`,
    tel: KODLAR[i % KODLAR.length] + String(i).padStart(7, '0'), email: `vetendas${i}@example.com`, verified: true, ...o,
  }
}

export const P_VAQIF = 'p0', P_SEVINC = 'p1', P_NATIQ = 'p2'
const people: Person[] = [
  person(0, { fin: '5NMN001', ad: 'Vaqif', soyad: 'Əsgərov', ata: 'Rəşid', dogum: '1958-04-17', rayon: 'Bərdə rayonu' }),
  person(1, { fin: '5NMN002', ad: 'Sevinc', soyad: 'İsmayılova', ata: 'Akif', dogum: '1984-09-02', rayon: 'Sumqayıt şəhəri' }),
  person(2, { fin: '5NMN003', ad: 'Natiq', soyad: 'Cəfərov', ata: 'Yusif', dogum: '1971-01-26', rayon: 'Gəncə şəhəri' }),
  ...Array.from({ length: 67 }, (_, k) => person(k + 3)),
]
// Bir neçə şəxsin FİN-i hələ alınmayıb
for (const i of [11, 24, 38, 52]) Object.assign(people[i], { fin: null, verified: false, dogum: '', unvan: '' })
people.push(TEST_USER)

/** İAMAS sorğusunu təqlid edir: bazada hələ olmayan şəxs */
export const REYESTR: Person[] = [
  person(90, { id: 'r1', fin: '5NMN777', ad: 'Aytən', soyad: 'Səfərova', ata: 'Sabir', cins: 'Qadın', dogum: '1990-06-11', rayon: 'Yasamal rayonu', tel: '', email: '' }),
  person(91, { id: 'r2', fin: '5NMN555', ad: 'Nigar', soyad: 'Kərimli', ata: 'Tofiq', cins: 'Qadın', dogum: '1988-03-14', rayon: 'Abşeron rayonu', tel: '', email: '' }),
]

const QISA: Record<number, [string, string][]> = {
  4: [['Uşağın yaşayış yeri üzrə məktəbə qəbul edilməməsi', 'Ümumtəhsil məktəbi']],
  9: [['İşdən çıxarılarkən son haqq-hesabın ödənilməməsi', 'İşəgötürən müəssisə'], ['Üç aylıq əməkhaqqının ödənilməməsi', 'İşəgötürən müəssisə']],
  12: [['İstintaqın qeyri-obyektiv aparılmasından şikayət', 'Rayon polis şöbəsi']],
  24: [['Qətnamənin icraya yönəldilməməsi', 'Rayon məhkəməsi'], ['Məhkəmə prosesinin uzadılmasından narazılıq', 'Rayon məhkəməsi']],
  26: [['Mənzil növbəsinin irəliləməməsi', 'Yerli icra hakimiyyəti']],
  32: [['Dərman preparatı ilə təmin olunmaması', 'Şəhər poliklinikası'], ['İcbari sığorta üzrə müayinədən imtina', 'Rayon xəstəxanası']],
  34: [['Ünvanlı sosial yardımın təyin edilməməsi', 'Yerli sosial müdafiə şöbəsi'], ['Əlillik dərəcəsinin yenidən təyin edilməməsi', 'Tibbi-sosial ekspertiza'], ['Pensiyanın düzgün hesablanmaması', 'Yerli sosial müdafiə şöbəsi']],
  36: [['Fərdi evin qaz xəttinə qoşulmaması', 'Qaz istismar sahəsi']],
  38: [['Kompensasiyanın ödənilməməsi', 'Yerli icra hakimiyyəti']],
  42: [['Pay torpağının sənədləşdirilməməsi', 'Bələdiyyə'], ['Həyətyanı sahənin zəbt olunması', 'Bələdiyyə']],
}
const metnYarat = (qisa: string, sub: string) =>
  `Hörmətli Ombudsman,\n\nSizə "${qisa.toLocaleLowerCase('az')}" məsələsi ilə bağlı müraciət edirəm. Aidiyyəti quruma bir neçə dəfə yazılı müraciət etsəm də, əsaslandırılmış cavab almamışam.\n\nMəsələnin (${sub.toLocaleLowerCase('az')}) araşdırılmasını və pozulmuş hüquqlarımın bərpasına kömək göstərilməsini xahiş edirəm.`

type Raw = Omit<App, 'id' | 'no' | 'esasId' | 'tarixce' | 'yon' | 'nezaret' | 'imzalayan' | 'cavab' | 'cavabId' | 'hesab' | 'yazisma'> & { ref?: number }
const raw: Raw[] = []
const add = (personId: string, gun: number, topicId: number, status: Status, elaqe: Elaqe, o: Partial<Raw> = {}) => {
  const t = TOPICS.find(x => x.id === topicId)!
  const [qisa, subyekt] = pick(QISA[topicId])
  const sub = o.sub ?? pick(t.subs)
  const date = addDays(TODAY, -gun)
  const q = o.qisa ?? qisa
  raw.push({
    personId, date, topicId, sub, subyekt, qisa: q, metn: metnYarat(q, sub), status, elaqe,
    nov: (rnd() < 0.72 ? 'Şikayət' : rnd() < 0.85 ? 'Ərizə' : 'Təklif') as Nov,
    usul: pick(['E-mail', 'E-mail', 'E-mail', 'Poçtla', 'Qəbulda (yazılı)', 'Çağrı mərkəzi', 'Onlayn', 'Yerlərdə qəbul']),
    due: addDays(date, 30), icraci: status === 'FİN gözlənilir' || status === 'Qeydiyyata alınıb' || status === 'Baxılmadadır' ? '' : pick(ICRACILAR),
    files: rnd() < 0.6 ? ['muraciet.pdf'] : ['muraciet.pdf', 'elave_sened.pdf'], ...o,
  })
}

// Əsas nümunə: bir vətəndaş, 20 müraciət (18 eyni məsələ + 2 ayrıca məsələ)
const PENS = { sub: 'Pensiyanın düzgün hesablanmaması', subyekt: 'Yerli sosial müdafiə şöbəsi', nov: 'Şikayət' as Nov }
const PV = ['Pensiyanın düzgün hesablanmaması', 'Pensiyanın hesablanmasında səhv barədə', 'Pensiya məbləğinin azaldılmasından şikayət', 'Əmək stajının pensiyada nəzərə alınmaması']
;[171, 158, 149, 140, 126, 117, 104, 96, 83, 77, 64, 52, 41, 33, 24, 16, 9, 3].forEach((g, i) =>
  add(P_VAQIF, g, 34, g > 40 ? 'İcra olunub' : i === 17 ? 'Baxılmadadır' : 'İcradadır', i === 0 ? 'İlkin' : i === 7 || i === 13 ? 'Dublikat' : 'Təkrar',
    { ...PENS, qisa: PV[i % 4], icraci: i === 17 ? '' : 'İcraçı B.' }))
add(P_VAQIF, 88, 42, 'İcra olunub', 'İlkin', { qisa: 'Pay torpağının sənədləşdirilməməsi', sub: 'Sənədləşmə problemi', subyekt: 'Bələdiyyə' })
add(P_VAQIF, 20, 32, 'İcradadır', 'İlkin', { qisa: 'Dərman preparatı ilə təmin olunmaması', sub: 'Dərman preparatları ilə təmin', subyekt: 'Şəhər poliklinikası' })

;[62, 38, 21, 12, 5].forEach((g, i) => add(P_SEVINC, g, 9, i < 1 ? 'İcra olunub' : 'İcradadır', i ? 'Təkrar' : 'İlkin', { qisa: 'İşdən çıxarılarkən son haqq-hesabın ödənilməməsi', sub: 'Son haqq-hesabın verilməməsi', icraci: 'İcraçı D.' }))
;[45, 30, 8].forEach((g, i) => add(P_NATIQ, g, 36, i ? 'İcradadır' : 'İmzadadır', i ? 'Təkrar' : 'İlkin', { icraci: 'İcraçı A.', qisa: 'Fərdi evin qaz xəttinə qoşulmaması' }))

const TW = [34, 34, 34, 34, 9, 9, 24, 24, 32, 32, 12, 38, 42, 42, 26, 4, 36]
for (let i = 3; i < 70; i++) {
  const n = i % 9 === 0 ? 3 : i % 4 === 0 ? 2 : 1
  const topic = pick(TW)
  const base = Math.floor(rnd() * 56)
  const start = raw.length
  for (let k = 0; k < n; k++) {
    const g = Math.max(0, base - k * (4 + Math.floor(rnd() * 9)))
    const st: Status = !people[i].fin ? 'FİN gözlənilir' : g > 32 ? (rnd() < 0.86 ? 'İcra olunub' : 'İcradadır') : g < 1 ? 'Qeydiyyata alınıb' : g < 3 ? 'Baxılmadadır' : pick(['İcradadır', 'İcradadır', 'İcradadır', 'İmzadadır', 'İcra olunub'] as Status[])
    const f = raw[start]
    add('p' + i, k ? g : base, topic, st, k ? 'Təkrar' : 'İlkin', k ? { qisa: f.qisa, sub: f.sub, subyekt: f.subyekt } : {})
  }
}

// Portal kabinetinin nümunəsi: üç müraciət üç fərqli mərhələdə. Əsas nümunələrin id-ləri dəyişməsin deyə sıralamadan sonra əlavə olunur.
const testApps = () => {
  add('pt', 27, 36, 'İcra olunub', 'İlkin', { nov: 'Şikayət', usul: 'E-mail', icraci: 'İcraçı A.' })
  add('pt', 8, 42, 'İcradadır', 'İlkin', { nov: 'Şikayət', usul: 'E-mail', icraci: 'İcraçı C.', qisa: 'Pay torpağının sənədləşdirilməməsi', sub: 'Sənədləşmə problemi', subyekt: 'Bələdiyyə' })
  add('pt', 0, 32, 'Qeydiyyata alınıb', 'İlkin', { nov: 'Ərizə', usul: 'Onlayn', qisa: 'Dərman preparatı ilə təmin olunmaması', sub: 'Dərman preparatları ilə təmin', subyekt: 'Şəhər poliklinikası' })
}
raw.sort((a, b) => a.date.localeCompare(b.date))
testApps()
/** Nömrə formatı şərtidir: Nazirlər Kabinetinin qərarı ilə dəqiqləşdirilməlidir. */
export const nomre = (topicId: number, seq: number, date: string) => `2-${topicId}/1-${seq}/${date.slice(0, 4)}`

const huq = (w: string) => { const h = HUQUQLAR.find(x => x === w); if (!h) throw new Error('Hüquqi kateqoriya tapılmadı: ' + w); return h }
const HUQUQ: Record<number, string> = { 4: huq('Təhsil hüququ'), 9: huq('Əmək hüququ'), 12: huq('Azadlıq hüququ'), 24: huq('Hüquq və azadlıqların inzibati və məhkəmə təminatı hüququ'), 26: huq('Mənzil hüququ'), 32: huq('Sağlamlığın qorunması hüququ'), 34: huq('Sosial təminat hüququ'), 36: huq('Sosial təminat hüququ'), 38: huq('Zərərin ödənilməsini tələb etmək hüququ'), 42: huq('Mülkiyyət hüququ') }
const tekrarMi = (e: Elaqe) => e === 'Təkrar' || e === 'Dublikat'
const apps: App[] = raw.map((r, i) => {
  const seq = 4210 + i
  const tarixce = [{ date: r.date, kim: 'Qeydiyyatçı', ne: 'Müraciət qeydiyyata alındı' }]
  if (r.elaqe === 'Təkrar' || r.elaqe === 'Dublikat') tarixce.push({ date: r.date, kim: 'Qeydiyyatçı', ne: `Əlaqə qərarı: ${r.elaqe.toLocaleLowerCase('az')}` })
  const id = 'a' + seq, yon: Yon[] = []
  const y = (kimden: string, kime: string, tip: Yon['tip'], hal: Yon['hal'], qeyd = '') => yon.push({ id: id + '-' + yon.length, kimden, kime, tip, hal, qeyd, date: r.date })
  const bitib = r.status === 'İcra olunub', vizada = r.status === 'İmzadadır' && i % 2 === 0, imza = r.status === 'İmzadadır' && !vizada
  if (r.icraci || r.status === 'Baxılmadadır') {
    y('Qeydiyyatçı', 'Şöbə müdiri', 'Baxılma üçün', r.icraci ? 'Baxılıb' : 'Gözləyir')
    tarixce.push({ date: r.date, kim: 'Qeydiyyatçı', ne: 'Baxılma üçün göndərildi: Şöbə müdiri' })
  }
  if (r.icraci) {
    y('Şöbə müdiri', r.icraci, 'İcra üçün', bitib ? 'İcra edilib' : imza || vizada ? 'Cavab hazırlanıb' : 'Gözləyir', tekrarMi(r.elaqe) ? 'Əvvəlki müraciətlərlə birlikdə araşdırılsın.' : 'Baxılıb qanunvericiliyə uyğun cavab hazırlansın.')
    const komek = ICRACILAR[(ICRACILAR.indexOf(r.icraci) + 1) % ICRACILAR.length]
    if (i % 5 === 0) y('Şöbə müdiri', komek, 'Müştərək icra üçün', bitib ? 'İcra edilib' : 'Gözləyir')
    if (i % 7 === 0) y('Şöbə müdiri', 'Aparat rəhbəri', 'Məlumat üçün', bitib ? 'Tanış olub' : 'Gözləyir')
    if (imza || bitib || vizada) {
      const ilk = vizada && i % 4 === 0
      y(r.icraci, 'Şöbə müdiri', 'Viza üçün', ilk ? 'Gözləyir' : 'Viza verilib'); yon.at(-1)!.qrup = 1
      if (vizada) { y(r.icraci, 'Aparat rəhbəri', 'Viza üçün', ilk ? 'Növbədə' : 'Gözləyir'); yon.at(-1)!.qrup = 2 }
      tarixce.push({ date: r.date, kim: r.icraci, ne: 'Cavab vizaya göndərildi' })
    }
    if (imza || bitib) y(r.icraci, 'Ombudsman', 'İmza üçün', bitib ? 'İmzalanıb' : 'Gözləyir')
  }
  if (r.icraci) tarixce.push({ date: r.date, kim: 'Şöbə müdiri', ne: `İcra üçün göndərildi: ${r.icraci}` })
  if (r.status === 'İcra olunub') { const d = addDays(r.date, 18); tarixce.push({ date: d > TODAY ? TODAY : d, kim: r.icraci, ne: 'Cavab göndərildi, müraciət bağlandı' }) }
  const app: App = { ...r, status: vizada ? 'Vizadadır' : r.status, imzalayan: imza || bitib || vizada ? 'Ombudsman' : '', id, yon, nezaret: i % 11 === 0, no: nomre(r.topicId, seq, r.date), esasId: null, tarixce }
  if (imza || bitib || vizada) {
    const s = SABLONLAR[i % SABLONLAR.length], d = addDays(r.date, 18), tarix = d > TODAY ? TODAY : d
    const metn = s.metn(app).replace(/\[görülmüş[^\]]*\]/, 'sənədlərə yenidən baxılmış və qərar dəyişdirilmişdir').replace(/\[araşdırmanın[^\]]*\]/, 'məsələyə qurum tərəfindən baxılmış və qərar təqdim olunmuş sənədlər əsasında qəbul edilmişdir')
      .replace(/\[hüquqi[^\]]*\]/, 'Siz qərardan inzibati qaydada və ya məhkəməyə şikayət verə bilərsiniz').replace(/\[əsaslandırmanı[^\]]*\]/, 'təqdim olunmuş sənədlər qərarın əsaslı olduğunu göstərir').replace(/\[qurumun[^\]]*\]/, 'aidiyyəti qurum')
    app.cavab = { sablon: s.ad, metn, netice: s.netice, meslehet: s.ad === 'İzah verilməsi', kateqoriyalar: [HUQUQ[r.topicId]], subyekt: r.subyekt, meruze: i % 6 === 0, usul: r.usul === 'E-mail' ? 'E-mail' : 'Poçtla', files: [], hamcinin: [], versiyalar: [{ metn, tarix }], yazan: r.icraci, tarix }
  }
  return app
})
for (const a of apps) if (a.elaqe !== 'İlkin') a.esasId = apps.find(b => b.personId === a.personId && b.topicId === a.topicId && b.elaqe === 'İlkin')?.id ?? null
// Nömrələr tarix ardıcıllığı ilə verilir
;[...apps].sort((a, b) => a.date.localeCompare(b.date)).forEach((a, i) => { a.no = nomre(a.topicId, 4210 + i, a.date) })
const torpaq = apps.find(a => a.personId === 'pt' && a.topicId === 42)!
torpaq.yazisma = [{ kimden: 'Aparat', metn: 'Torpaq payına hüququnuzu təsdiq edən sənədin surətini göndərin.', tarix: addDays(TODAY, -2) }]
torpaq.tarixce.push({ date: addDays(TODAY, -2), kim: 'İcraçı C.', ne: 'Vətəndaşdan əlavə məlumat istənildi' })

const son = (pid: string, t: number) => apps.filter(a => a.personId === pid && a.topicId === t).at(-1)!.id
const tk = (topicId: number, sub: string, subyekt: string, qisa: string, eminlik: number, nov: Nov = 'Şikayət') => ({ topicId, sub, subyekt, qisa, eminlik, nov })
const m = (id: string, x: Omit<Mail, 'id' | 'state' | 'date'> & { date?: string }): Mail => ({ id, state: 'yeni', date: TODAY, ...x })

const mails: Mail[] = [
  m('m1', {
    from: 'vetendas0@example.com', fromName: 'Vaqif Əsgərov', subject: 'Pensiyam barədə yenidən', saat: '09:42', files: ['staj_arayisi.pdf'],
    body: 'Salam. Mən Əsgərov Vaqif Rəşid oğlu, Bərdə rayonunda yaşayıram. Pensiyamın məbləği düzgün hesablanmayıb, 11 illik əmək stajım nəzərə alınmayıb. Bu barədə Sizə əvvəl də yazmışam. FİN: 5NMN001. Telefon: 0500000000. Xahiş edirəm kömək edəsiniz.',
    tapilan: { ad: 'Vaqif', soyad: 'Əsgərov', ata: 'Rəşid', fin: '5NMN001', tel: '0500000000', rayon: 'Bərdə rayonu' },
    teklif: tk(34, 'Pensiyanın düzgün hesablanmaması', 'Yerli sosial müdafiə şöbəsi', 'Pensiya hesablanarkən 11 illik əmək stajının nəzərə alınmaması', 94), personId: P_VAQIF, oxsar: { appId: son(P_VAQIF, 34), faiz: 91 },
  }),
  m('m2', {
    from: 'n.yeni@example.com', fromName: 'nigar yeni', subject: 'Kömək edin', saat: '09:15', files: [],
    body: 'Hörmətli Ombudsman, oğlumu yaşadığımız ünvan üzrə məktəbə qəbul etmirlər. Deyirlər ki, yer yoxdur. Dərslər çoxdan başlayıb, uşaq evdə qalıb. Nə etməliyəm?',
    tapilan: {}, teklif: tk(4, 'Məktəbə qəbul, köçürülmə və çıxarılma', 'Ümumtəhsil məktəbi', 'Uşağın yaşayış ünvanı üzrə məktəbə qəbul edilməməsi', 88), personId: null, oxsar: null,
  }),
  m('m3', {
    from: 'sevinc.is@example.com', fromName: 'Sevinc İsmayılova', subject: 'Son haqq-hesab', saat: '08:57', files: ['emr_sureti.jpg'],
    body: 'Salam. İsmayılova Sevinc Akif qızı. İşdən çıxarıldıqdan sonra son haqq-hesabım hələ də verilməyib. Artıq bir neçə dəfə yazmışam, cavab gözləyirəm. FİN 5NMN002. Bu dəfə başqa poçt ünvanımdan yazıram.',
    tapilan: { ad: 'Sevinc', soyad: 'İsmayılova', ata: 'Akif', fin: '5NMN002' },
    teklif: tk(9, 'Son haqq-hesabın verilməməsi', 'İşəgötürən müəssisə', 'İşdən çıxarıldıqdan sonra son haqq-hesabın verilməməsi', 96), personId: P_SEVINC, oxsar: { appId: son(P_SEVINC, 9), faiz: 88 },
  }),
  m('m4', {
    from: 'aytan.s@example.com', fromName: 'Aytən Səfərova', subject: 'Sığorta ilə bağlı şikayət', saat: '08:20', files: ['gonderis.pdf', 'cavab_mektubu.pdf'],
    body: 'Mən Səfərova Aytən Sabir qızı, FİN kodum 5NMN777. Yasamal rayonunda yaşayıram. Həkimin göndərişi olsa da, icbari tibbi sığorta üzrə müayinədən imtina etdilər. Araşdırılmasını xahiş edirəm. Əlaqə: 0500000090.',
    tapilan: { ad: 'Aytən', soyad: 'Səfərova', ata: 'Sabir', fin: '5NMN777', tel: '0500000090', rayon: 'Yasamal rayonu' },
    teklif: tk(32, 'İcbari tibbi sığortadan istifadə', 'Rayon xəstəxanası', 'İcbari tibbi sığorta üzrə müayinədən imtina edilməsi', 92), personId: null, oxsar: null,
  }),
  m('m5', {
    from: 'info@example.org', fromName: 'Tədbir təşkilatçısı', subject: 'Seminara dəvət', saat: '18:05', date: addDays(TODAY, -1), files: ['proqram.pdf'],
    body: 'Hörmətli əməkdaşlar, sizi gələn ay keçiriləcək seminara dəvət edirik. Proqram əlavədədir. İştirakınızı təsdiq etməyinizi xahiş edirik.',
    tapilan: {}, teklif: tk(4, 'Orta məktəblərdə təhsilin vəziyyəti', '', 'Seminara dəvət məktubu', 21, 'Təklif'), personId: null, oxsar: null,
  }),
]

export const SEED = { people, apps, mails, nextSeq: 4210 + apps.length }
