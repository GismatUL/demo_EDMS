import { useLayoutEffect, useRef } from 'react'
import { telFmt, telTam, telYaz } from '../tel'

/** Dəyəri 0501112233 kimi saxlayır, ekranda 050 111 22 33 göstərir. */
export function TelInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLInputElement>(null), sag = useRef<number | null>(null)
  // Kursor sağındakı rəqəmlərin sayına görə yerində saxlanılır, ortadan düzəliş edəndə sona atılmır
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || sag.current === null) return
    let i = el.value.length
    for (let n = sag.current; n > 0 && i > 0; i--) if (/\d/.test(el.value[i - 1])) n--
    while (sag.current > 0 && el.value[i - 1] === ' ') i--
    el.setSelectionRange(i, i); sag.current = null
  })
  return <input ref={ref} type="tel" inputMode="tel" autoComplete="tel-national" placeholder="050 111 22 33" value={telFmt(value)}
    onChange={e => { sag.current = e.target.value.slice(e.target.selectionStart ?? undefined).replace(/\D/g, '').length; onChange(telYaz(e.target.value)) }}
    onBlur={() => { const t = telTam(value); if (t !== value) onChange(t) }} />
}
