import type { Person } from '../data/types'
import { TEST_USER } from '../data/testUser'
import { API, cavabla, DEMO_ACAR, type ApiCavab, type ApiSexs, type ApiSorgu } from './registry'

export type Netice = ApiCavab & { menbe: 'server' | 'brauzer' }
/** Server varsa, HTTP ilə soruşur; dist/index.html birbaşa açılıbsa, eyni məntiqi brauzerdə işlədir. */
export async function sorusSorgu(q: ApiSorgu): Promise<Netice> {
  if (location.protocol.startsWith('http')) try {
    const r = await fetch(q.path, { method: q.method, headers: { ...(q.acar ? { 'X-Demo-Key': q.acar } : {}), ...(q.body ? { 'Content-Type': 'application/json' } : {}) }, body: q.body ? JSON.stringify(q.body) : undefined })
    if (r.headers.get('content-type')?.includes('application/json')) return { status: r.status, body: await r.json(), menbe: 'server' }
  } catch { /* server əlçatan deyil, aşağıda brauzerdə cavablandırılır */ }
  await new Promise(r => setTimeout(r, 400))
  return { ...cavabla(q, TEST_USER), menbe: 'brauzer' }
}
export const finSorgusu = (fin: string): ApiSorgu => ({ method: 'GET', path: `${API}/${fin}`, acar: DEMO_ACAR })
export const tesdiqSorgusu = (fin: string, birthDate: string): ApiSorgu => ({ method: 'POST', path: API + '/verify', body: { fin, birthDate } })

/** Tapılmasa, null qaytarır. */
export async function sexsGetir(q: ApiSorgu): Promise<Person | null> {
  const r = await sorusSorgu(q)
  if (r.status !== 200) return null
  const s = r.body as ApiSexs
  return { id: 'r-' + s.fin, fin: s.fin, ad: s.name, soyad: s.surname, ata: s.patronymic, cins: s.gender === 'F' ? 'Qadın' : 'Kişi', dogum: s.birthDate, rayon: s.address.region, unvan: s.address.line, tel: '', email: '', verified: true }
}
