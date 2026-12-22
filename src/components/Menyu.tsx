import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import { Menu, X } from 'lucide-react'

/** Mobil menyu: keçiddə, Escape ilə və kənara toxunduqda bağlanır. */
export function useMenyu<T extends HTMLElement>() {
  const [ac, setAc] = useState(false), ref = useRef<T>(null), { pathname, search } = useLocation()
  useEffect(() => setAc(false), [pathname, search])
  useEffect(() => {
    if (!ac) return
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setAc(false); ref.current?.querySelector<HTMLElement>('.m-dug')?.focus() } }
    const kenar = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setAc(false) }
    document.addEventListener('keydown', key); document.addEventListener('pointerdown', kenar)
    return () => { document.removeEventListener('keydown', key); document.removeEventListener('pointerdown', kenar) }
  }, [ac])
  return { ac, setAc, ref }
}

export const MenyuDuyme = ({ ac, setAc, id, say = 0 }: { ac: boolean; setAc: (v: boolean) => void; id: string; say?: number }) =>
  <button type="button" className="m-dug" aria-expanded={ac} aria-controls={id} aria-label={say ? `Menyu, ${say} yeni` : 'Menyu'} onClick={() => setAc(!ac)}>{ac ? <X size={22} /> : <Menu size={22} />}{say > 0 && !ac && <i>{say}</i>}</button>

/** Yeni səhifə yuxarıdan açılır; brauzerin "geri" düyməsində mövqeyə toxunulmur. */
export function SehifeBasi() {
  const { pathname } = useLocation(), nov = useNavigationType()
  useEffect(() => { if (nov !== 'POP') scrollTo(0, 0) }, [pathname])
  return null
}
