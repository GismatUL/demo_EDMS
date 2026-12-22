// Mövcud sistemin sənədləşməsindən götürülmüş sorğu kitabçaları (qısaldılmış).
export const TOPICS: { id: number; ad: string; subs: string[] }[] = [
  { id: 4, ad: 'Elm və təhsil', subs: ['Məktəbə qəbul, köçürülmə və çıxarılma', 'Orta məktəblərdə təhsilin vəziyyəti', 'Müəllim – şagird münasibətləri', 'Müəllimlərin işə qəbulu'] },
  { id: 9, ad: 'Əmək hüququnun pozulması', subs: ['Əmək müqaviləsinin ləğv edilməsi', 'Əməkhaqqının ödənilməməsi', 'Son haqq-hesabın verilməməsi', 'Məzuniyyətin verilməməsi'] },
  { id: 12, ad: 'Hüquq mühafizə orqanlarının fəaliyyəti', subs: ['Təhqiqatın qeyri-obyektiv aparılması', 'Müstəntiqin hərəkətlərindən narazı', 'İttiham aktından narazı'] },
  { id: 24, ad: 'Məhkəmələrin fəaliyyəti', subs: ['Süründürməçilik', 'Vəsatətə baxılmaması', 'Məhkəmə aktlarından narazılıq', 'Məhkəmə qərarının icraya yönəldilməməsi'] },
  { id: 26, ad: 'Mənzil', subs: ['Mənzil növbəsi', 'Evlə təmin'] },
  { id: 32, ad: 'Səhiyyə və tibbi sığorta', subs: ['Dərman preparatları ilə təmin', 'Göndərişin verilməməsi', 'İcbari tibbi sığortadan istifadə', 'Həkimin hərəkətlərindən narazılıq'] },
  { id: 34, ad: 'Sosial müdafiə', subs: ['Növbəti əlilliyin təyin edilməməsi', 'Pensiyanın düzgün hesablanmaması', 'Pensiyanın dayandırılması', 'Ünvanlı dövlət sosial yardımı', 'Müavinətin təyin edilməməsi'] },
  { id: 36, ad: 'Qaz təchizatı', subs: ['Qaz təchizatı məsələləri'] },
  { id: 38, ad: 'Şəhər, rayon icra hakimiyyətləri və bələdiyyələr', subs: ['Kompensasiyanın ödənişində problem', 'Bələdiyyənin fəaliyyətindən narazı', 'İcra hakimiyyətinin fəaliyyətindən narazı'] },
  { id: 42, ad: 'Torpaq', subs: ['Pay torpağının verilməməsi', 'Sənədləşmə problemi', 'Torpağın zəbt olunması', 'Torpağın qanunsuz alınması'] },
]
export const topicAd = (id: number) => TOPICS.find(t => t.id === id)?.ad ?? '—'

export const USULLAR = ['E-mail', 'Poçtla', 'Qəbulda (yazılı)', 'Qəbulda (şifahi)', 'Çağrı mərkəzi', 'Onlayn', 'Yerlərdə qəbul', 'Poçt qutusu', 'Telegram', 'Faksla', 'Kollektiv', 'Sayt', 'RSD']
export const NOVLER = ['Ərizə', 'Şikayət', 'Təklif'] as const
export const STATUSLAR = ['Qeydiyyata alınıb', 'FİN gözlənilir', 'Baxılmadadır', 'İcradadır', 'Vizadadır', 'İmzadadır', 'İcra olunub'] as const
export const RAYONLAR = ['Bakı şəhəri', 'Binəqədi rayonu', 'Xətai rayonu', 'Nizami rayonu', 'Yasamal rayonu', 'Sabunçu rayonu', 'Sumqayıt şəhəri', 'Gəncə şəhəri', 'Şəki şəhəri', 'Quba rayonu', 'Bərdə rayonu', 'Ağdam rayonu', 'Şəmkir rayonu', 'Göyçay rayonu', 'Füzuli rayonu', 'Abşeron rayonu', 'Ağdaş rayonu', 'Lənkəran şəhəri', 'Masallı rayonu']
export const QRUPLAR = ['Məcburi köçkün', 'Qaçqın', 'Şəhid ailəsi', 'Müharibə veteranı', 'Pensiyaçı', 'Ahıl', 'Əlillik-digər', 'Həbs olunmuş şəxs', 'Məhkum', 'Miqrant', 'Uşaq-digər']
export const ICRACILAR = ['İcraçı A.', 'İcraçı B.', 'İcraçı C.', 'İcraçı D.', 'İcraçı E.']
export const RAHBARLER = ['Ombudsman', 'Aparat rəhbəri', 'Şöbə müdiri']
export const ISTIFADECI = 'Qeydiyyatçı'
export const EMEKDASLAR = [{ qrup: 'Rəhbərlik', adlar: RAHBARLER }, { qrup: 'İcraçılar', adlar: ICRACILAR }, { qrup: 'Qeydiyyat', adlar: [ISTIFADECI] }]
