# demo_EDMS

## Vətəndaş müraciətləri – klikləyə bilən prototip

React + TypeScript + Vite. Məlumat bazası yoxdur: test istifadəçisindən başqa bütün məlumatlar uydurmadır və yaddaşda saxlanılır (səhifəni yeniləyəndə sıfırlanır).

- Təqdimat üçün: `dist/index.html` faylını brauzerdə açın (server və internet lazım deyil).
- İnkişaf üçün: `npm install`, sonra `npm run dev`.
- Yenidən yığmaq üçün: `npm run build`.

Şərti qəbul edilənlər: qeydiyyat nömrəsinin formatı (`src/data/seed.ts`, `nomre`), 30 günlük icra müddəti,
reyestr sorğusu, süni intellektin təklifləri və e-poçt göndərişi təqlid olunur.

## Daxili sistem

Göndərmə (icra, baxılma, məlumat), viza, imza və cavabın yazılması işləyir. İstifadəçini yuxarı sağdakı siyahıdan dəyişin.

## Vətəndaş portalı (`#/portal`)

Portal və daxili sistem eyni məlumatdan istifadə edir: portaldan göndərilən müraciət qeydiyyatçının "Mənə göndərilənlər" bölməsinə düşür, imzalanmış cavab isə portalda görünür.

- Nümunə giriş kodu: `123456`. Nümunə hesablar giriş səhifəsindədir.
- Vətəndaşa daxili marşrut, viza, əməkdaş adları və qaralamalar göstərilmir.
- Hesab yalnız özündən göndərilən müraciətləri görür. E-poçt şəxsin qeydindəki ünvanla uyğundursa, hamısını görür.
- Əlaqə məlumatı, mərkəzlər və baxılmayan müraciətlərin siyahısı ombudsman.az saytından götürülüb (22.12.2026) və təsdiqlənməlidir.
- Qəbula onlayn yazılma, qəbul saatlarının bölgüsü və yazışma təklifdir: hazırkı saytda belə xidmət tapılmayıb.
- SMS, e-poçt, birdəfəlik kod və reyestr yoxlaması təqlid olunur.

Şəxsi kabinetin bölmələri: İcmal, Müraciətlər, Sorğular və qəbul, Bildirişlər, Profilim.

## Bələdçi (`#/beledci`)

Müraciətin yolu, nümayiş ardıcıllığı və demo API-nin sınağı bir səhifədədir. Yan menyudan və portalın yuxarısından açılır.

## Demo reyestr API-si

`npm run dev` və `npm run preview` ilə birlikdə işləyir. `dist/index.html` birbaşa açılanda eyni cavabı brauzer özü hazırlayır.

| Sorğu | Kim üçün | Şərt |
|---|---|---|
| `GET /api/v1/persons/{fin}` | Daxili sistem | `X-Demo-Key: daxili-sistem` başlığı |
| `POST /api/v1/persons/verify` | Portal | `{ "fin", "birthDate" }` birlikdə uyğun gəlməlidir |

```bash
curl -H "X-Demo-Key: daxili-sistem" http://localhost:4173/api/v1/persons/5NMN777
```

Portalda FİN tək kifayət etmir: əks halda hər kəs başqasının ünvanını və doğum tarixini öyrənə bilərdi. Açar yalnız nümayiş üçündür, real sistemdə serverlərarası autentifikasiya, sorğu limiti və audit lazımdır.

## Test istifadəçisi

Məlumat `test-user.json` faylındadır və sahibinin razılığı ilə istifadə olunur. Başqa şəxslə sınamaq üçün faylı dəyişib yenidən yığın. Faylı silsəniz, uydurma şəxs (`5NMN888`) işlədilir.

## Mobil nömrələr

Qəbul olunan operator kodları: 050, 051, 010 (Azercell), 055, 099 (Bakcell), 070, 077 (Nar), 060 (Naxtel). Siyahı `src/tel.ts` faylındadır. `+994 50 111 22 33` və `(050) 111-22-33` kimi yazılışlar da qəbul olunur, nömrə `0501112233` şəklində saxlanılır.
