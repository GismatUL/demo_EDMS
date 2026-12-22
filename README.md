# demo_EDMS

## Vətəndaş müraciətləri – klikləyə bilən prototip

React + TypeScript + Vite. Backend yoxdur: bütün məlumatlar uydurmadır və yaddaşda saxlanılır (səhifəni yeniləyəndə sıfırlanır).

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
