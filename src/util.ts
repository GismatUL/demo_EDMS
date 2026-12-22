const AYLAR = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr']
const pad = (n: number) => String(n).padStart(2, '0')
export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const TODAY = iso(new Date())
export const addDays = (s: string, n: number) => {
  const [y, m, d] = s.split('-').map(Number)
  return iso(new Date(y, m - 1, d + n))
}
const utc = (s: string) => Date.parse(s + 'T00:00:00Z')
export const daysBetween = (a: string, b: string) => Math.round((utc(b) - utc(a)) / 864e5)
export const fmt = (s: string) => (s ? s.split('-').reverse().join('.') : '—')
export const fmtUzun = (s: string) => { const [y, m, d] = s.split('-').map(Number); return `${d} ${AYLAR[m - 1]} ${y}` }
export const fmtQisa = (s: string) => { const [, m, d] = s.split('-').map(Number); return `${d} ${m === 6 || m === 7 ? AYLAR[m - 1] : AYLAR[m - 1].slice(0, 3)}` }

const MAP: Record<string, string> = { ə: 'e', ı: 'i', ö: 'o', ü: 'u', ş: 's', ç: 'c', ğ: 'g' }
/** "ismayilov" yazanda "İsmayılov" da tapılsın */
export const fold = (s: string) => s.toLocaleLowerCase('az').replace(/[əıöüşçğ]/g, c => MAP[c])
export const FIN_RE = /^[0-9A-HJ-NP-Z]{7}$/
export const TEL_RE = /^0\d{9}$/
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
