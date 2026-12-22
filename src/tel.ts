/** Azərbaycanın mobil operator kodları. Yeni kod verilsə, yalnız bura əlavə olunur. Nömrə daşına bildiyi üçün kod cari operatoru göstərmir. */
export const OPERATORLAR = { Azercell: ['050', '051', '010'], Bakcell: ['055', '099'], Nar: ['070', '077'], Naxtel: ['060'] }
export const KODLAR = Object.values(OPERATORLAR).flat()
export const TEL_RE = new RegExp(`^(${KODLAR.join('|')})\\d{7}$`)

/** Yazılan mətni 0501112233 şəklinə gətirir: +994 50…, 00994…, 994…, (050) 111-22-33 qəbul olunur. */
export function telYaz(xam: string): string {
  const d = xam.replace(/\D/g, ''), arti = xam.trim().startsWith('+')
  const beyn = d.startsWith('00994') ? d.slice(5) : d.startsWith('994') && (arti || d.length >= 12) ? d.slice(3) : ''
  if (beyn) return ('0' + beyn.replace(/^0+/, '')).slice(0, 10)
  return d.startsWith('0') ? d.slice(0, 10) : (arti ? '+' : '') + d.slice(0, 12)
}
/** Sahədən çıxanda: 501112233 → 0501112233 */
export const telTam = (v: string) => TEL_RE.test('0' + v) ? '0' + v : v
export const telFmt = (v: string) => v.startsWith('0') ? [v.slice(0, 3), v.slice(3, 6), v.slice(6, 8), v.slice(8)].filter(Boolean).join(' ') : v
export function telXeta(v: string): string {
  if (TEL_RE.test(v)) return ''
  if (!v) return 'Mobil nömrəni daxil edin'
  if (/^0\d{2}/.test(v) && !KODLAR.includes(v.slice(0, 3))) return `Operator kodu yanlışdır. Mümkün kodlar: ${KODLAR.join(', ')}`
  return 'Nömrəni tam yazın, məsələn: 050 111 22 33'
}
