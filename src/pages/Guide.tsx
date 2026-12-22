import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Play } from 'lucide-react'
import { Field, Panel } from '../components/ui'
import { finSorgusu, sorusSorgu, tesdiqSorgusu, type Netice } from '../api/client'
import type { ApiSorgu } from '../api/registry'
import { TEST_USER } from '../data/testUser'

const YOL: [string, string, string, string][] = [
  ['Müraciət daxil olur', 'Vətəndaş və ya Qeydiyyatçı', 'Portal, e-poçt, poçt, qəbul və ya zəng. E-poçtu süni intellekt oxuyur, qeydiyyatı əməkdaş təsdiqləyir.', 'Qəbul olundu'],
  ['Şəxs müəyyən edilir', 'Qeydiyyatçı', 'FİN üzrə reyestrdən məlumat gəlir. Həmin şəxsin əvvəlki müraciətləri göstərilir, təkrar olub-olmadığına əməkdaş qərar verir.', 'Qəbul olundu'],
  ['Baxılma', 'Şöbə müdiri', 'Müraciətə baxır, dərkənar yazır və icraçı təyin edir.', 'Araşdırılır'],
  ['İcra', 'İcraçı', 'Araşdırır, lazım olsa vətəndaşa yazır, cavab layihəsi hazırlayır.', 'Araşdırılır'],
  ['Viza', 'Şöbə müdiri və digər vizaçılar', 'Cavabı təsdiqləyir və ya səbəb yazıb geri qaytarır.', 'Cavab hazırlanır'],
  ['İmza', 'Ombudsman', 'Cavabı imzalayır, müraciət bağlanır.', 'Cavab verildi'],
]
const DEMO: [string, string?, string?][] = [
  ['Portalda "Test istifadəçi" ilə daxil olun (kod 123456), FİN və doğum tarixini yazın. Qalan məlumatı API doldurur.', 'Portala giriş', '/portal/giris'],
  ['Kabinetdə üç nümunə müraciətə baxın: biri qəbul olunub, biri araşdırılır və cavabınızı gözləyir, biri cavablandırılıb.', 'Kabinet', '/portal/kabinet'],
  ['Yeni müraciət göndərin. "Nümunə ilə doldur" düyməsi formanı doldurur.', 'Müraciət et', '/portal/muraciet'],
  ['Daxili sistemə keçin. Müraciət Qeydiyyatçının siyahısındadır, onu Şöbə müdirinə göndərin.', 'Mənə göndərilənlər', '/mene'],
  ['Yuxarı sağda istifadəçini dəyişərək davam edin: Şöbə müdiri, İcraçı, viza, Ombudsman.'],
  ['Portala qayıdın: imzalanmış cavab kabinetdə görünür.', 'Kabinet', '/portal/kabinet'],
]

export default function Guide() {
  return <div className="bel"><div className="head"><div><h1>Sistem necə işləyir</h1><p>İki hissə var: əməkdaşlar üçün daxili sistem və vətəndaşlar üçün portal. Hər ikisi eyni müraciətlərlə işləyir.</p></div></div>
    <Panel title="Müraciətin yolu" sub="Vətəndaş yalnız son sütunu görür. Daxili göndərişlər, viza və əməkdaş adları portala çıxmır."><div className="scroll"><table className="ks"><thead><tr><th>Addım</th><th>Kim edir</th><th>Nə baş verir</th><th>Portalda</th></tr></thead><tbody>{YOL.map(([a, k, n, p], i) => <tr key={a}><td><b>{i + 1}. {a}</b></td><td data-l="Kim edir">{k}</td><td data-l="Nə baş verir">{n}</td><td data-l="Portalda">{p}</td></tr>)}</tbody></table></div></Panel>
    <Panel title="Nümayiş ardıcıllığı" sub="Səhifəni yeniləməyin: bütün dəyişikliklər sıfırlanır."><ol className="bel-ol">{DEMO.map(([t, ad, to]) => <li key={t}>{t}{to && <> <Link to={to}>{ad}<ArrowRight size={14} /></Link></>}</li>)}</ol></Panel>
    <Sinaq />
    <Panel title="Nəyi təqlid edirik"><ul className="bel-ul"><li><b>Reyestr:</b> yuxarıdakı demo API. Real sistemdə dövlət reyestrinə təhlükəsiz inteqrasiya olacaq, hansı vasitə ilə qoşulacağı dəqiqləşdirilməlidir.</li><li><b>Giriş kodu, SMS və e-poçt:</b> göndərilmir, kod həmişə 123456-dır.</li><li><b>Süni intellekt:</b> təkliflər əvvəlcədən hazırlanıb.</li><li><b>Məlumat bazası:</b> yoxdur, hər şey brauzerin yaddaşındadır.</li><li><b>Elektron imza:</b> yalnız düymədir.</li></ul></Panel>
  </div>
}

function Sinaq() {
  const [nov, setNov] = useState<'fin' | 'verify'>('fin'), [fin, setFin] = useState(TEST_USER.fin!), [dogum, setDogum] = useState(TEST_USER.dogum)
  const [res, setRes] = useState<Netice | null>(null), [yuk, setYuk] = useState(false)
  const q: ApiSorgu = nov === 'fin' ? finSorgusu(fin) : tesdiqSorgusu(fin, dogum)
  const yolla = async () => { setYuk(true); setRes(await sorusSorgu(q)); setYuk(false) }
  const sec = (n: typeof nov) => { setNov(n); setRes(null) }
  return <Panel title="Demo reyestr API-si" sub="Şəxsin məlumatını FİN üzrə qaytarır"><div className="pad bel-api"><div>
    <div className="p-sec2">{([['fin', 'Daxili sistem: FİN'], ['verify', 'Portal: FİN + doğum tarixi']] as const).map(([k, t]) => <label key={k} className={nov === k ? 'on' : ''}><input type="radio" name="api" checked={nov === k} onChange={() => sec(k)} />{t}</label>)}</div>
    <p className="hint">{nov === 'fin' ? 'Əməkdaş üçün FİN kifayətdir, çünki sorğu daxili açarla gedir.' : 'Portalda FİN tək kifayət etmir: əks halda hər kəs başqasının ünvanını öyrənə bilərdi.'}</p>
    <div className="form two"><Field label="FİN"><input value={fin} maxLength={7} onChange={e => { setFin(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '')); setRes(null) }} /></Field>{nov === 'verify' && <Field label="Doğum tarixi"><input type="date" value={dogum} onChange={e => { setDogum(e.target.value); setRes(null) }} /></Field>}</div>
    <div className="p-num"><b>Nümunələr</b>{[[TEST_USER.fin!, TEST_USER.dogum, 'Test istifadəçi'], ['5NMN001', '1958-04-17', 'Vaqif, 20 müraciət'], ['5NMN777', '1990-06-11', 'Aytən, yeni şəxs'], ['5NMN999', '1990-01-01', 'Tapılmayan FİN']].map(([f, d, t]) => <button type="button" key={f} onClick={() => { setFin(f); setDogum(d); setRes(null) }}>{f}<span>{t}</span></button>)}</div>
    <button className="btn primary" disabled={yuk} onClick={yolla}><Play size={16} />Sorğu göndər</button></div>
    <div><pre className="kod">{`${q.method} ${q.path}${q.acar ? `\nX-Demo-Key: ${q.acar}` : ''}${q.body ? `\n\n${JSON.stringify(q.body, null, 2)}` : ''}`}</pre>
      <div aria-live="polite">{res && <><p className="bel-st"><span className={'tag ' + (res.status === 200 ? 'yasil' : 'sari')}>{res.status}</span>{res.menbe === 'server' ? 'Cavabı lokal server verdi' : 'Server yoxdur, cavab brauzerdə hazırlandı'}</p><pre className="kod cvb">{JSON.stringify(res.body, null, 2)}</pre></>}</div></div>
  </div></Panel>
}
