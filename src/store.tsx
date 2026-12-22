import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { App, Cavab, Elaqe, Mail, Person, PortalSorgu, Yon } from './data/types'
import { nomre, REYESTR, SEED } from './data/seed'
import { ISTIFADECI } from './data/refs'
import { gonder, yoxla, type YonDraft } from './routing'
import { sinxron } from './cavab'
import { addDays, daysBetween, fold, TODAY } from './util'

export type YeniApp = Pick<App, 'nov' | 'usul' | 'topicId' | 'sub' | 'subyekt' | 'qisa' | 'metn' | 'files' | 'elaqe' | 'esasId'> & { date?: string; yon?: YonDraft; hesab?: string }
export type PortalMuraciet = Pick<App, 'nov' | 'topicId' | 'sub' | 'subyekt' | 'qisa' | 'metn' | 'files'>
const portaldan = (a: App, qeyd: string): Yon => ({ id: `${a.id}-${a.yon.length}`, kimden: 'Vətəndaş portalı', kime: ISTIFADECI, tip: 'Baxılma üçün', qeyd, date: TODAY, hal: 'Gözləyir' })

interface Store {
  people: Person[]; apps: App[]; mails: Mail[]
  user: string; setUser: (u: string) => void
  axin: (id: string, f: (a: App) => App, mesaj: string) => void
  /** Qaralamanı saxlayır, tarixçəyə yazmır */
  cavabYaz: (id: string, c: Cavab) => void
  yonlendir: (id: string, d: YonDraft) => void
  tanis: (id: string, yonId: string) => void
  personOf: (id: string) => Person
  appsOf: (personId: string) => App[]
  register: (a: YeniApp, p: Person, qeyd: string) => App
  updateApp: (id: string, patch: Partial<App>, ne: string) => void
  decide: (id: string, e: Elaqe, esasId: string | null) => void
  updateMail: (id: string, patch: Partial<Mail>) => void
  /** Portal: giriş, profil, müraciət, yazışma və digər sorğular */
  sessiya: { email: string; personId: string | null } | null
  gorunen: App[]; sorgular: PortalSorgu[]
  portalGiris: (email: string) => void; portalCixis: () => void
  profilTamamla: (d: { fin: string; soyad: string; ad: string; dogum: string; tel: string }) => string
  portalMuraciet: (a: PortalMuraciet, qeyd: string) => App
  mesajYaz: (id: string, kimden: 'Vətəndaş' | 'Aparat', metn: string) => void
  sorguYarat: (s: Pick<PortalSorgu, 'nov' | 'metn' | 'altnov' | 'merkez' | 'gun' | 'saat'>) => void
  sorguCavab: (id: string, status: PortalSorgu['status'], cavab: string) => void
  toast: string; notify: (t: string) => void
}
const Ctx = createContext<Store>(null!)
export const useStore = () => useContext(Ctx)

/** Məlumat yalnız yaddaşdadır: səhifə yenilənəndə nümunə ilkin vəziyyətinə qayıdır. */
export function StoreProvider({ children }: { children: ReactNode }) {
  const [people, setPeople] = useState(SEED.people)
  const [apps, setApps] = useState(SEED.apps)
  const [mails, setMails] = useState(SEED.mails)
  const [seq, setSeq] = useState(SEED.nextSeq)
  const [toast, notify] = useState('')
  const [user, setUser] = useState(ISTIFADECI)
  const [sessiya, setSessiya] = useState<Store['sessiya']>(null)
  const [sorgular, setSorgular] = useState<PortalSorgu[]>([])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => notify(''), 4500); return () => clearTimeout(t) }, [toast])

  const updateApp = useCallback((id: string, patch: Partial<App>, ne: string) =>
    setApps(l => l.map(a => a.id === id ? { ...a, ...patch, tarixce: [...a.tarixce, { date: TODAY, kim: user, ne }] } : a)), [user])

  const value = useMemo<Store>(() => ({
    people, apps, mails, toast, notify, updateApp, user, setUser,
    axin: (id, f, mesaj) => { setApps(l => { const n = l.map(x => x.id === id ? f(x) : x); return sinxron(n, n.find(x => x.id === id)!) }); notify(mesaj) },
    cavabYaz: (id, cavab) => setApps(l => l.map(x => x.id === id ? { ...x, cavab } : x)),
    yonlendir: (id, d) => {
      const a = apps.find(x => x.id === id)
      if (!a || yoxla(d, a.icraci)) return
      setApps(l => l.map(x => x.id === id ? gonder(x, d, user) : x))
      notify(`Göndərildi: ${d.setirler.map(s => s.kime).join(', ')}`)
    },
    tanis: (id, yonId) => {
      const a = apps.find(x => x.id === id)!
      updateApp(id, { yon: a.yon.map(y => y.id === yonId ? { ...y, hal: 'Tanış olub' } : y) }, 'Tanış oldu')
      notify('Tanış oldunuz')
    },
    personOf: id => people.find(p => p.id === id)!,
    appsOf: id => apps.filter(a => a.personId === id).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)),
    register: (a, p, qeyd) => {
      const date = a.date ?? TODAY
      const { yon, ...qalan } = a
      const yeni: App = {
        ...qalan, date, id: 'a' + seq, no: nomre(a.topicId, seq, date), personId: p.id,
        due: addDays(date, 30), icraci: '', yon: [], nezaret: false, imzalayan: '',
        status: !p.fin ? 'FİN gözlənilir' : 'Qeydiyyata alınıb',
        tarixce: [{ date: TODAY, kim: user, ne: qeyd }],
      }
      const app = yon?.setirler.length ? gonder(yeni, yon, user) : yeni
      setPeople(l => l.some(x => x.id === p.id) ? l.map(x => x.id === p.id ? p : x) : [...l, p])
      setApps(l => [...l, app]); setSeq(seq + 1)
      notify(`Qeydiyyata alındı: ${app.no}`)
      return app
    },
    decide: (id, elaqe, esasId) => {
      const esas = apps.find(x => x.id === esasId)
      updateApp(id, { elaqe, esasId }, `Əlaqə qərarı: ${elaqe.toLocaleLowerCase('az')}${esas ? ` (${esas.no})` : ''}`)
      notify(`Qərar yadda saxlanıldı: ${elaqe.toLocaleLowerCase('az')}`)
    },
    sessiya, sorgular,
    // E-poçtu şəxsin qeydindəki ünvanla uyğun gələn hesab hamısını, digərləri yalnız özünün göndərdiklərini görür
    gorunen: !sessiya?.personId ? [] : apps.filter(a => a.personId === sessiya.personId && (a.hesab === sessiya.email || people.find(p => p.id === a.personId)?.email.toLowerCase() === sessiya.email)).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)),
    portalGiris: e => { const email = e.trim().toLowerCase(); setSessiya({ email, personId: people.find(p => p.email.toLowerCase() === email)?.id ?? apps.find(a => a.hesab === email)?.personId ?? null }) },
    portalCixis: () => setSessiya(null),
    profilTamamla: d => {
      if (!sessiya) return 'Yenidən daxil olun'
      const r = [...people, ...REYESTR].find(p => p.fin === d.fin)
      // Hansı sahənin səhv olduğu deyilmir ki, başqasının məlumatı öyrənilə bilməsin
      if (!r || fold(r.ad) !== fold(d.ad.trim()) || fold(r.soyad) !== fold(d.soyad.trim()) || r.dogum !== d.dogum) return 'Məlumat reyestrə uyğun gəlmir. Şəxsiyyət vəsiqəsindəki kimi yazdığınızı yoxlayın.'
      const kohne = people.find(p => p.id === sessiya.personId && !p.fin), movcud = people.some(p => p.id === r.id)
      setPeople(l => [...l.filter(p => p.id !== kohne?.id), ...(movcud ? [] : [{ ...r, email: sessiya.email, tel: d.tel }])])
      setApps(l => l.map(a => {
        if (a.personId !== kohne?.id) return a
        const b: App = { ...a, personId: r.id, hesab: sessiya.email, tarixce: [...a.tarixce, { date: TODAY, kim: 'Vətəndaş portalı', ne: `Vətəndaş FİN-i təqdim etdi: ${r.fin}` }] }
        return a.status === 'FİN gözlənilir' ? { ...b, status: 'Qeydiyyata alınıb', yon: [...b.yon, portaldan(b, 'Vətəndaşın FİN-i portalda təsdiqləndi')] } : b
      }))
      setSessiya({ ...sessiya, personId: r.id }); notify('Məlumatlarınız təsdiqləndi')
      return ''
    },
    portalMuraciet: (a, qeyd) => {
      const yeni: App = {
        ...a, usul: 'Onlayn', elaqe: 'İlkin', esasId: null, date: TODAY, id: 'a' + seq, no: nomre(a.topicId, seq, TODAY), personId: sessiya!.personId!, hesab: sessiya!.email,
        due: addDays(TODAY, 30), icraci: '', yon: [], nezaret: false, imzalayan: '', status: 'Qeydiyyata alınıb', tarixce: [{ date: TODAY, kim: 'Vətəndaş portalı', ne: 'Portaldan daxil oldu və qeydiyyata alındı' }],
      }
      yeni.yon = [portaldan(yeni, qeyd)]
      setApps(l => [...l, yeni]); setSeq(seq + 1)
      return yeni
    },
    mesajYaz: (id, kimden, metn) => {
      setApps(l => l.map(a => a.id === id ? { ...a, yazisma: [...(a.yazisma ?? []), { kimden, metn, tarix: TODAY }], tarixce: [...a.tarixce, { date: TODAY, kim: kimden === 'Aparat' ? user : 'Vətəndaş portalı', ne: kimden === 'Aparat' ? 'Vətəndaşdan əlavə məlumat istənildi' : 'Vətəndaş əlavə məlumat göndərdi' }] } : a))
      notify('Mesaj göndərildi')
    },
    sorguYarat: s => { setSorgular(l => [...l, { ...s, id: 's' + (l.length + 1), personId: sessiya!.personId!, email: sessiya!.email, tarix: TODAY, status: 'Gözləyir' }]); notify('Sorğunuz göndərildi') },
    sorguCavab: (id, status, cavab) => { setSorgular(l => l.map(s => s.id === id ? { ...s, status, cavab } : s)); notify(`Yadda saxlanıldı: ${status.toLocaleLowerCase('az')}`) },
    updateMail: (id, patch) => setMails(l => l.map(m => m.id === id ? { ...m, ...patch } : m)),
  }), [people, apps, mails, seq, toast, updateApp, user, sessiya, sorgular])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const aciq = (a: App) => a.status !== 'İcra olunub'
export const qalan = (a: App) => daysBetween(TODAY, a.due)
export const gecikib = (a: App) => aciq(a) && qalan(a) < 0
export const tezlikle = (a: App) => aciq(a) && qalan(a) >= 0 && qalan(a) <= 3
export const tekrar = (a: App) => a.elaqe === 'Təkrar' || a.elaqe === 'Dublikat'
export const adSoyad = (p: Person) => [p.soyad, p.ad].filter(Boolean).join(' ') || 'Adı məlum deyil'
/** Müraciətlərin aid olduğu ayrı-ayrı məsələlər */
export const meseleler = (l: App[]) => {
  const m = new Map<string, App[]>()
  for (const a of l) { const k = a.elaqe === 'İlkin' || !a.esasId ? a.id : a.elaqe === 'Əlaqəli' ? a.id : a.esasId; m.set(k, [...(m.get(k) ?? []), a]) }
  return [...m.values()].sort((a, b) => b.length - a.length)
}
