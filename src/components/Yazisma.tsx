import { useState } from 'react'
import { Send } from 'lucide-react'
import type { App } from '../data/types'
import { useStore } from '../store'
import { fmt } from '../util'

/** Vətəndaşla Aparat arasında yazışma: hər iki tərəf eyni mətni görür. */
export function Yazisma({ a, men }: { a: App; men: 'Vətəndaş' | 'Aparat' }) {
  const { mesajYaz } = useStore(), [t, setT] = useState('')
  const l = a.yazisma ?? [], bagli = a.status === 'İcra olunub'
  if (bagli && !l.length) return null
  return <section className="panel yz"><header><div><h2>{men === 'Aparat' ? 'Vətəndaşla yazışma' : 'Əlavə məlumat və suallar'}</h2><p>{men === 'Aparat' ? 'Yazdığınız mesajı vətəndaş portalda görür' : 'Yeni sənəd və ya fakt varsa, yeni müraciət göndərmədən burada yazın'}</p></div></header>
    {l.length > 0 && <ul>{l.map((y, i) => <li key={i} className={y.kimden === men ? 'men' : ''}><b>{y.kimden === men ? 'Siz' : y.kimden === 'Aparat' ? 'Ombudsman Aparatı' : 'Vətəndaş'}</b><p>{y.metn}</p><small>{fmt(y.tarix)}</small></li>)}</ul>}
    {!bagli && <form onSubmit={e => { e.preventDefault(); if (t.trim()) { mesajYaz(a.id, men, t.trim()); setT('') } }}><textarea rows={2} aria-label="Mesaj" value={t} onChange={e => setT(e.target.value)} placeholder={men === 'Aparat' ? 'Vətəndaşdan əlavə məlumat istəyin' : 'Mesajınızı yazın'} /><button className="btn" disabled={!t.trim()}><Send size={16} />Göndər</button></form>}
  </section>
}
