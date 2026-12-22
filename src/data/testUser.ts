import type { Person } from './types'

/** vite.config.ts `test-user.json` faylı varsa, onu bura ötürür. */
declare const __TEST_USER__: Partial<Person> | null | undefined
const UYDURMA: Person = {
  id: 'pt', fin: '5NMN888', ad: 'Murad', soyad: 'Nümunəyev', ata: 'Kamil', cins: 'Kişi', dogum: '1995-05-20', rayon: 'Göyçay rayonu', unvan: 'Nümunə küç., ev 12',
  tel: '0500000088', email: 'test.user@example.com', verified: true,
}
export const testUser = (o?: Partial<Person> | null): Person => ({ ...UYDURMA, ...o, id: 'pt' })
export const TEST_USER = testUser(typeof __TEST_USER__ === 'undefined' ? null : __TEST_USER__)
