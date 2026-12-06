# Risinājuma novērtēšanas plāns

## 1. daļa: Vai funkcija darbojas, kā paredzēts?

Mērķis: Novērtēt, vai sistēmas galvenās funkcionalitātes (lietotāja reģistrācija, veģetāro opciju filtrēšana, izvēļu saglabāšana, diētas plānošana, analīze un maltītes kaloriju aprēķins) darbojas pareizi un atbilst lietotāja vajadzībām, lai klients varētu droši un bez kļūmēm izvēlēties savam budžetam un mērķiem atbilstošu uztura plānu.

### Lietotāja stāsts Nr. 1
Klients vēlas apskatīt tikai veģetārās opcijas, jo jāmaksimizē klientu daudzveidību (Prioritāte: 2).

| Nr. | Akceptēšanas kritērijs | Kā pārbaudīsim |
| :--- | :--- | :--- |
| 1.1 | Aktivizējot veģetāro opciju filtru, sarakstā tiek parādītas 100% opciju ar atzīmi «Veģetārs» (0 neveģetāru vienību) | Manuāla pārbaude |
| 1.2 | Atspējojot veģetāro opciju filtru, atkal tiek parādīts pilns pieejamo opciju saraksts | Manuāla pārbaude |
| 1.3 | Ja veģetāru opciju nav, tiek parādīts saprotams paziņojums (nevis tukša ekrāna kļūda) | Manuāla pārbaude |

### Lietotāja stāsts Nr. 2
Klients vēlas piereģistrēties, jo vēlas, lai tā izvēles tiktu saglabātas (Prioritāte: 1).

| Nr. | Akceptēšanas kritērijs | Kā pārbaudīsim |
| :--- | :--- | :--- |
| 2.1 | Ievadot korektus reģistrācijas datus, lietotāja konts un izvēles saglabājas arī pēc atkārtotas pieslēgšanās | Manuāla pārbaude |
| 2.2 | Reģistrēšana ar jau aizņemtu e-pastu vai nepareiziem datiem, tiek parādīts kļūdas ziņojums un konts netiek izveidots (100% noraidīšana) | Automātisks tests |
| 2.3 | Izvēļu atjaunināšana pēc reģistrācijas saglabā jaunākās vērtības | Manuāla pārbaude |

### Lietotāja stāsts Nr. 3
Klients vēlas saplānot sev diētu, jo grib veselīgāku dzīves stilu (Prioritāte: 1).

| Nr. | Akceptēšanas kritērijs | Kā pārbaudīsim |
| :--- | :--- | :--- |
| 3.1 | Izvēloties budžetu, tiek sastādīts diētas plāns uz nedēļu un kopējā summa nepārsniedz norādīto budžetu | Manuāla pārbaude |
| 3.2 | Diētas plānā iekļautās opcijas atbilst lietotāja parametriem (piem., veģetārs, alerģijas/izslēgtie produkti, svara mērķis) | Automātisks tests |
| 3.3 | Ja diētas plāns netiek saglabāts (piem., nav norādīts budžets), lietotājs saņem brīdinājumu | Manuāla pārbaude |
| 3.4 | Tiek norādīti produkti un to daudzumi nedēļas periodam paredzēto uzturvielu sasniegšanai| Manuāla pārbaude |
| 3.5 | Piedāvātās receptes ir pagatavojamas no pieejamajiem/plānā iekļautajiem produktiem | Manuāla pārbaude |
| 3.6 | Pieprasot plāna ģenerēšanu, nedēļas plāns parādās 30 sekunžu laikā. | Ar hronometru mēra laiku no pogas nospiešanas līdz brīdim, kad redzams viss rezultāts. |
| 3.7 | Vismaz 90 % mēģinājumu lietotājs patstāvīgi izveido nedēļas plānu norādītajam budžetam. | Katram mēģinājumam reģistrē, vai lietotājs bez palīdzības iegūst plānu, kas iekļaujas budžetā. |

### Lietotāja stāsts Nr. 4
Klients vēlas analizēt diētu, jo vēlas izvēlēties labāko plānu sev (Prioritāte: 2).

| Nr. | Akceptēšanas kritērijs | Kā pārbaudīsim |
| :--- | :--- | :--- |
| 4.1 | Pieprasot diētas analīzi, tiek parādīts kopsavilkums par izvēlēto plānu | Manuāla pārbaude |
| 4.2 | Salīdzinot divus dažādus plānus ar zināmiem datiem, analīzes rādītāji sakrīt ar sagaidāmajiem aprēķiniem | Automātisks tests |
| 4.3 | Ja plānā nav datu, analīzes skatā tiek parādīts atbilstošs paziņojums bez kļūdām | Manuāla pārbaude |
| 4.4 | Analīzes/plāna izveidē tiek ievērots klienta budžets, pat ja trūkst noteiktu uzturvielu | Manuāla pārbaude |
| 4.5 | Pieprasot diētas analīzi, analīzes kopsavilkums parādās 30 sekunžu laikā. | Ar hronometru mēra laiku no pogas nospiešanas līdz brīdim, kad redzams viss rezultāts. |

### Lietotāja stāsts Nr. 5
Klients vēlas aprēķināt cik kalorijas tiek iegūtas no vienas maltītes, jo jānovērtē maltītes alternatīvas (Prioritāte: 3).

| Nr. | Akceptēšanas kritērijs | Kā pārbaudīsim |
| :--- | :--- | :--- |
| 5.1 | Atlasot sastāvdaļas, tiek aprēķināts un parādīts kopējais kaloriju skaits | Manuāla pārbaude |
| 5.2 | Pie zināmiem testa datiem, piem., maltīte ar 250 kcal + 150 kcal, aprēķinātais rezultāts ir 400 kcal | Automātisks tests |
| 5.3 | Ievadot nekorektu vērtību (piem., negatīvu skaitli vai tekstu), tiek parādīts kļūdas ziņojums | Automātisks tests |

## 2. daļa: Funkciju pareizdarbības noteikšana un pārbaude

### 1. Kvalitātes rādītāji (ISO/IEC 25010) Rādītājs -> Mērs -> Kriterijs

| Stāsts / Koncepts | ISO/IEC 25010 rādītājs | Mērs | Mērķa vērtība | Kritērijs | Testa ieeja / nosacījums | Sagaidāmais iznākums (Jā/Nē) | Kā pārbaudīsim |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| LietStāsts-1 (Recepte, Birka) | Funkcionālā piemērotība | Pareizi attēloto veģetāro opciju īpatsvars | 100% | 1.1 | Filtrēšanas slēdzis «Veģetārs» ieslēgts pie jauktām receptēm | Sarakstā tiek parādītas tikai receptes ar birku «Veģetārs» (Jā/Nē) | Manuāla pārbaude |
| LietStāsts-1 (Recepte, Birka) | Funkcionālā piemērotība | Pilna saraksta atjaunošanas precizitāte | 100% | 1.2 | Filtrēšanas slēdzis «Veģetārs» izslēgts | Atkal tiek parādīts pilns pieejamo opciju saraksts (Jā/Nē) | Manuāla pārbaude |
| LietStāsts-2 (Lietotājs, Profils) | Uzticamība | Sekmīgu reģistrācijas un datu saglabāšanas testu īpatsvars | 100% | 2.1 | Korekti reģistrācijas dati un saglabātas preferences | Konts un izvēles saglabājas arī pēc atkārtotas pieslēgšanās (Jā/Nē) | Manuāla pārbaude |
| LietStāsts-2 (Lietotājs, Profils) | Drošība | Nekorektu reģistrācijas datu noraidīšanas īpatsvars | 100% | 2.2 | Reģistrācija ar jau aizņemtu e-pastu vai nekorektiem datiem | Parādās kļūdas ziņojums un konts netiek izveidots (Jā/Nē) | Automātisks tests |
| LietStāsts-3 (Diētas plāns, Ēdienreize) | Funkcionālā piemērotība | Diētas plāna atbilstība lietotāja budžetam | 100% | 3.1 | Nedēļas diētas plāna sastādīšana ar budžetu 35–100 € | Plāna kopējā summa nepārsniedz norādīto budžetu (Jā/Nē) | Manuāla pārbaude |
| LietStāsts-3 (Diētas plāns, Profils) | Funkcionālā piemērotība | Diētas plāna atbilstība kaloriju un uztura prasībām | 100% | 3.2 | Parametri: veģetārs uzturs, alerģijas, svara mērķis, kcal | Plānā iekļautās opcijas atbilst visiem norādītajiem parametriem (Jā/Nē) | Automātisks tests |
| LietStāsts-3 (Diētas plāns, Recepte) | Funkcionālā piemērotība | Piedāvāto recepšu saderība ar plāna produktiem | 100% | 3.5 | Recepšu ģenerēšana/atlase nedēļas plāna produktiem | Visas piedāvātās receptes ir pagatavojamas no plāna produktiem (Jā/Nē) | Manuāla pārbaude |
| LietStāsts-4 (Analīzes sesija, Diētas plāns) | Funkcionālā piemērotība | Diētas analīzes aprēķinu precizitāte | 100% | 4.2 | Divu plānu salīdzināšana ar zināmiem uzturvērtības datiem | Analīzes rādītāji sakrīt ar sagaidāmajiem aprēķiniem (Jā/Nē) | Automātisks tests |
| LietStāsts-5 (Recepte, Receptes sastāvdaļa, Produkts) | Funkcionālā piemērotība | Kaloriju aprēķina precizitāte | 100% | 5.2 | Maltītes sastāvdaļas ar 250 kcal un 150 kcal | Aprēķinātais rezultāts ir tieši 400 kcal (Jā/Nē) | Automātisks tests |
| LietStāsts-5 (Recepte, Produkts) | Drošība | Nekorektu ievades datu noraidīšanas īpatsvars | 100% | 5.3 | Ievadīta negatīva kaloriju vērtība vai teksts | Tiek parādīts kļūdas paziņojums (Jā/Nē) | Automātisks tests |
| LietStāsts-3 / LietStāsts-4 (Diētas plāns, Analīzes sesija) | Veiktspējas efektivitāte | Sistēmas atbildes laiks | ≤ 30 sekundes | 3.6 un 4.5 | Plāna ģenerēšana vai diētas analīzes pieprasījums | Sistēma atgriež rezultātu ≤ 30 sekundēs (Jā/Nē) | Atbildes laika mērīšana |
| LietStāsts-3 (Diētas plāns) | Lietojamība | Patstāvīgi izpildīto plānošanas uzdevumu īpatsvars | ≥ 90 % | 3.7 | Dalībnieks saņem nedēļas budžetu | Patstāvīgi izveidots plāns norādītā budžeta ietvaros | Novēro uzdevuma izpildi un saskaita sekmīgos mēģinājumus. |

### 2. Kvalitātes rādītāju saikne ar lietotāju stāstiem

| Lietotāja stāsts | Atbilstošais kvalitātes rādītājs |
|---|---|
| Nr. 1 – Veģetāro opciju filtrēšana | Funkcionālā piemērotība |
| Nr. 2 – Lietotāja reģistrācija | Drošība, uzticamība |
| Nr. 3 – Diētas plānošana | Funkcionālā piemērotība, veiktspējas efektivitāte, lietojamība |
| Nr. 4 – Diētas analīze | Funkcionālā piemērotība, veiktspējas efektivitāte |
| Nr. 5 – Kaloriju aprēķināšana | Funkcionālā piemērotība, drošība |

### 3. Eksperimenta plāns

#### 3.1. Ieejas mainīgie

| Nr. | Ieejas mainīgais | Iespējamās vērtības | Saistītais lietotāja stāsts |
|---|---|---|---|
| 1 | Veģetārais filtrs | Ieslēgts / Izslēgts | 1 |
| 2 | Reģistrācijas dati | Korekti / Nekorekti | 2 |
| 3 | E-pasta adrese | Brīva / Jau reģistrēta | 2 |
| 4 | Pieejamais klienta budžets | 35-100 eiro | 3 |
| 5 | Klientu ikdienas kaloriju prasības | 500-10000 kcal | 3 |
| 6 | Klientu mērķis | Zaudēt svaru / Pielikt svaru / Nemainīt svaru | 3 |
| 7 | Diētas plāna dati | Ir dati / Nav datu | 4 |
| 8 | Klientu BMI | 10-50 | 4 |
| 9 | Maltītes kaloriju vērtības | Pozitīvas / Negatīvas / Nekorektas | 5 |
| 10 | Sastāvdaļu skaits | 1 / 2 / 3 | 5 |

### 3.2. Novērtēšanas mēri

| Nr. | Novērtēšanas mērs | Mērķa vērtība | Saistītais kvalitātes rādītājs |
|---|---|---|---|
| 1 | Pareizi attēloto veģetāro opciju īpatsvars | 100% | Funkcionālā piemērotība |
| 2 | Sekmīgu reģistrācijas un datu saglabāšanas testu īpatsvars | 100% | Uzticamība |
| 3 | Nekorektu reģistrācijas datu noraidīšanas īpatsvars | 100% | Drošība |
| 4 | Diētas plānu izveides atbilstība lietotāja budžetam | 100% | Funkcionālā piemērotība |
| 5 | Diētas plāna atbilstība lietotāja kaloriju prasībām un svara mērķim | 100% | Funkcionālā piemērotība |
| 6 | Diētas plānā norādīto produktu un uzturvielu daudzuma atbilstība noteiktajām prasībām | 100% | Funkcionālā piemērotība |
| 7 | Piedāvāto recepšu atbilstība pieejamajiem produktiem | 100% | Funkcionālā piemērotība |
| 8 | Diētas analīzes aprēķinu precizitāte | 100% | Funkcionālā piemērotība |
| 9 | Kaloriju aprēķina precizitāte | 100% | Funkcionālā piemērotība |
| 10 | Sistēmas atbildes laiks | ≤ 30 sekundes | Veiktspējas efektivitāte |
| 11 | Veiksmīgi izpildīto lietotāja uzdevumu īpatsvars | ≥ 90% | Lietojamība |

## 3.3. Mainīgo kombināciju tabula

| Eksperiments | Veģetārais filtrs | Budžets (€) | Kaloriju prasības (kcal/dienā) | Svara mērķis | BMI | Diētas dati | Kaloriju vērtības |
|---|---|---:|---:|---|---:|---|---|
| E1 | Ieslēgts | 50 | 2000 | Zaudēt svaru | 25 | Ir dati | Pozitīvas |
| E2 | Izslēgts | 70 | 2500 | Pielikt svaru | 22 | Ir dati | Pozitīvas |
| E3 | Ieslēgts | 35 | 1800 | Zaudēt svaru | 28 | Nav datu | Pozitīvas |
| E4 | Izslēgts | 100 | 3000 | Nemainīt svaru | 23 | Ir dati | Pozitīvas |
| E5 | Ieslēgts | 60 | 2200 | Nemainīt svaru | 24 | Ir dati | Nekorektas |
| E6 | Izslēgts | 45 | 1600 | Zaudēt svaru | 30 | Nav datu | Negatīvas |

## 3.4. Papildu testa scenāriji

| Nr. | Testa scenārijs | Sagaidāmais rezultāts | Lietotāja stāsts |
|---|---|---|---|
| T1 | Ievadīts budžets 35 € | Diētas plāns nepārsniedz 35 €. | 3 |
| T2 | Ievadīts budžets 100 € | Diētas plāns nepārsniedz 100 €. | 3 |
| T3 | Izvēlēts mērķis zaudēt svaru | Plāns atbilst izvēlētajam svara mērķim un kaloriju prasībām. | 3 |
| T4 | Izvēlēts veģetārais uzturs | Plānā nav iekļauti produkti, kas neatbilst veģetārajam uzturam. | 3 |
| T5 | Norādīts BMI 10 | Sistēma atpazīst, ka ievadītā vērtība ir ārpus paredzētā diapazona, un parāda brīdinājumu. | 4 |
| T6 | Norādīts BMI 50 | Sistēma korekti apstrādā augstu BMI vērtību un parāda atbilstošu informāciju. | 4 |
| T7 | Izvēlētas sastāvdaļas ar 250 kcal un 150 kcal | Sistēma aprēķina kopā 400 kcal. | 5 |
| T8 | Ievadīta negatīva kaloriju vērtība | Sistēma parāda kļūdas paziņojumu. | 5 |
| T9 | Tiek izmantota funkcija, kas ģenerē receptes ar MI | Sistēma piedāvā receptes, kuras iespējams pagatavot no pieejamajiem produktiem. | 3 |

## 3.5. Eksperimenta veikšanas kārtība

Eksperiments tiks veikts šādos soļos:

1. Sagatavot testa datus ar dažādām budžeta, kaloriju prasību un BMI vērtībām.

2. Pārbaudīt veģetārā filtra darbību, aktivizējot un deaktivizējot to.

3. Pārbaudīt reģistrācijas procesu ar korektiem un nekorektiem datiem.

4. Izveidot diētas plānus, izmantojot dažādus budžetus, kaloriju prasības un svara mērķus.

5. Pārbaudīt, vai diētas plānā iekļautie produkti un to daudzumi nodrošina plānotās uzturvielu prasības.

6. Pārbaudīt, vai sistēma piedāvā receptes, kuras iespējams pagatavot no plānā iekļautajiem produktiem.

7. Veikt diētas analīzi un salīdzināt iegūtos rezultātus ar sagaidāmajiem aprēķiniem.

8. Pārbaudīt kaloriju aprēķinu, izmantojot dažādas sastāvdaļu vērtības.

9. Izmērīt sistēmas atbildes laiku un reģistrēt iegūtos rezultātus.

10. Salīdzināt iegūtos rezultātus ar iepriekš noteiktajām mērķa vērtībām.

#### 3.6. Mērījumu reģistrēšana

Katrā E1–E6 kombinācijā plāna ģenerēšanas laiku (3.6) mēra atsevišķi. Analīzes laiku (4.5) mēra kombinācijās ar saglabātiem datiem. Ja datu nav, pārbauda paziņojumu atbilstoši 4.3. Laiku pieraksta sekundēs katram mēģinājumam. Kritērijs ir izpildīts, ja katrā attiecīgajā mēģinājumā rezultāts parādās 30 sekunžu laikā.

Lietojamības pārbaudē (3.7) pieci dalībnieki katrs veic divus uzdevumus ar 35 € un 100 € nedēļas budžetu. Izmanto vienu produktu katalogu. No desmit mēģinājumiem vismaz deviņos dalībniekam patstāvīgi jāizveido budžetam atbilstošs plāns.

Procentuālajiem mēriem aprēķina sekmīgo gadījumu skaitu, dalītu ar pārbaudīto gadījumu skaitu un reizinātu ar 100 %. Piemēram, filtram salīdzina parādīto recepšu sarakstu ar visām testa katalogā atzīmētajām veģetārajām receptēm. Kaloriju aprēķinam salīdzina sistēmas rezultātu ar iepriekš aprēķināto summu.

Katram mērījumam aizpilda vienu rindu. Faktisko vērtību un vērtējumu ieraksta pēc pārbaudes.

| Scenārijs | Kritērijs | Mērķis | Faktiskā vērtība | Izpildīts (jā/nē) |
|---|---|---|---|---|
| E1, plāna ģenerēšana | 3.6 | ≤ 30 s | | |
| E1, plāna analīze | 4.5 | ≤ 30 s | | |
| T7, kaloriju summa | 5.2 | 400 kcal | | |
| Lietojamības pārbaude | 3.7 | ≥ 90 % | | |
