import { REYESTR, SEED } from '../data/seed'
import type { Person } from '../data/types'
import { FIN_RE } from '../util'

/** Demo reyestr API-si. Həm Vite serverində, həm də (server olmayanda) brauzerdə eyni kod işləyir. */
export const API = '/api/v1/persons', DEMO_ACAR = 'daxili-sistem'
export interface ApiSorgu { method: string; path: string; acar?: string; body?: unknown }
export interface ApiCavab { status: number; body: unknown }
export interface ApiSexs { fin: string; surname: string; name: string; patronymic: string; gender: 'M' | 'F'; birthDate: string; address: { region: string; line: string } }

const sexs = (p: Person): ApiSexs => ({ fin: p.fin!, surname: p.soyad, name: p.ad, patronymic: p.ata, gender: p.cins === 'Qadın' ? 'F' : 'M', birthDate: p.dogum, address: { region: p.rayon, line: p.unvan } })
const xeta = (status: number, code: string, message: string): ApiCavab => ({ status, body: { error: { code, message } } })
const tapilmadi = () => xeta(404, 'NOT_FOUND', 'Məlumat tapılmadı')

export function cavabla(q: ApiSorgu, test: Person): ApiCavab {
  const tap = (fin: string) => [...SEED.people.filter(p => p.id !== 'pt' && p.verified), ...REYESTR, test].find(p => p.fin === fin)
  // Portal: FİN və doğum tarixi birlikdə uyğun gəlməlidir. Hansının səhv olduğu bildirilmir.
  if (q.path === API + '/verify') {
    if (q.method !== 'POST') return xeta(405, 'METHOD_NOT_ALLOWED', 'POST istifadə edin')
    const b = (q.body ?? {}) as { fin?: unknown; birthDate?: unknown }
    if (typeof b.fin !== 'string' || !FIN_RE.test(b.fin) || typeof b.birthDate !== 'string' || !b.birthDate) return xeta(400, 'INVALID_REQUEST', 'fin və birthDate məcburidir')
    const p = tap(b.fin)
    return p && p.dogum === b.birthDate ? { status: 200, body: sexs(p) } : tapilmadi()
  }
  // Daxili sistem: yalnız FİN, amma açarla
  if (q.path.startsWith(API + '/')) {
    if (q.method !== 'GET') return xeta(405, 'METHOD_NOT_ALLOWED', 'GET istifadə edin')
    if (q.acar !== DEMO_ACAR) return xeta(401, 'UNAUTHORIZED', 'X-Demo-Key başlığı tələb olunur')
    const fin = q.path.slice(API.length + 1)
    if (!FIN_RE.test(fin)) return xeta(400, 'INVALID_FIN', 'FİN 7 simvoldan ibarət olmalıdır')
    const p = tap(fin)
    return p ? { status: 200, body: sexs(p) } : tapilmadi()
  }
  return xeta(404, 'UNKNOWN_ENDPOINT', 'Belə ünvan yoxdur')
}
