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
| 3.6 | Pieprasot plāna ģenerēšanu, nedēļas plāns parādās 30 sekunžu laikā (K1). | Ar hronometru mēra laiku no pogas nospiešanas līdz brīdim, kad redzams viss rezultāts. |
| 3.7 | Vismaz 90 % mēģinājumu lietotājs patstāvīgi izveido nedēļas plānu norādītajam budžetam (K2). | Katram mēģinājumam reģistrē, vai lietotājs bez palīdzības iegūst plānu, kas iekļaujas budžetā. |

### Lietotāja stāsts Nr. 4
Klients vēlas analizēt diētu, jo vēlas izvēlēties labāko plānu sev (Prioritāte: 2).

| Nr. | Akceptēšanas kritērijs | Kā pārbaudīsim |
| :--- | :--- | :--- |
| 4.1 | Pieprasot diētas analīzi, tiek parādīts kopsavilkums par izvēlēto plānu | Manuāla pārbaude |
| 4.2 | Salīdzinot divus dažādus plānus ar zināmiem datiem, analīzes rādītāji sakrīt ar sagaidāmajiem aprēķiniem | Automātisks tests |
| 4.3 | Ja plānā nav datu, analīzes skatā tiek parādīts atbilstošs paziņojums bez kļūdām | Manuāla pārbaude |
| 4.4 | Analīzes/plāna izveidē tiek ievērots klienta budžets, pat ja trūkst noteiktu uzturvielu | Manuāla pārbaude |
| 4.5 | Pieprasot diētas analīzi, analīzes kopsavilkums parādās 30 sekunžu laikā (K1). | Ar hronometru mēra laiku no pogas nospiešanas līdz brīdim, kad redzams viss rezultāts. |

### Lietotāja stāsts Nr. 5
Klients vēlas aprēķināt cik kalorijas tiek iegūtas no vienas maltītes, jo jānovērtē maltītes alternatīvas (Prioritāte: 3).

| Nr. | Akceptēšanas kritērijs | Kā pārbaudīsim |
| :--- | :--- | :--- |
| 5.1 | Atlasot sastāvdaļas, tiek aprēķināts un parādīts kopējais kaloriju skaits | Manuāla pārbaude |
| 5.2 | Pie zināmiem testa datiem, piem., maltīte ar 250 kcal + 150 kcal, aprēķinātais rezultāts ir 400 kcal | Automātisks tests |
| 5.3 | Ievadot nekorektu vērtību (piem., negatīvu skaitli vai tekstu), tiek parādīts kļūdas ziņojums | Automātisks tests |

## 2. daļa: Funkciju pareizdarbības noteikšana un pārbaude

Kvalitātes rādītāju saikne ar lietotāju stāstiem
#### 2.1. Nefunkcionālie kvalitātes rādītāji
Kods | Kvalitātes rādītājs | Mērs | Mērķsa vērtība | Kā mērīsim |
|---|---|---|---|---|
K1 | veikstpējas efektivitāte | Sistēmas atbildes laiks sekundēs | ≤ 30s | Ar hronometru mēra plānu ģenerēšanas un analīzes laiku |
K2 | Lietojamība | Patstāvīgi sekmīgi izpildīto uzdevumu īpatsvars | ≥ 90% | Novēro lietotājus un aprēķina sekmīgo mēģinājumu īpatsvaru|

#### 2.2 Kvalitātes rādītāju saikne ar lietotāju stāstiem
Lietotāja stāsts | Kvalitātes rādītājs | Akceptēšanas kritērijs |
|---|---|---|
Nr.3 - Diētas plānošana | K1 | 3.6|
Nr.3 - Diētas plānošana | K2 | 3.7|
Nr.4 - Diētas analīze | K1| 4.5|
#### 2.3 Eksperimenta plāns 
Novērtēt un novērot, kā lietotāja nedēļas budžets un dienas kaloriju mērķis ietekmē diētas plāna ģenerēšanas un analīzes ātrumu (K1), kā arī pārbaudīt, vai liettāji spēj patstāvīgi izveidot budžetam atbilstošu diētas plānu (K2)
##### Ieejas mainīgie
Nr. | Neatkarīgais mainīgais | Iespējamās vēr'tibas |
|---|---|---|
1|Nedēļas budžets| 35 €, 70 €, 100 €|
2|Dienas kaloriju mērķis|1800kcal, 2200kcal, 2600kcal|
##### Mainīgo kombināciju tabula
*|1800 kcal | 2200 kcal | 2600 kcal |
|---|---|---|---|
35€|E1|E2|E3|
70€|E4|E5|E6|
100€|E7|E8|E9|

Eksperiments|Budžets(€)|Kalorijas (kcal)|K1|K2 - mēģinājumu skaits|
|---|---|---|---|---|
E1|35|1800|≤ 30s|10|
E2|35|2200|≤ 30s|10|
E3|35|2600|≤ 30s|10|
E4|70|1800|≤ 30s|10|
E5|70|2200|≤ 30s|10|
E6|70|2600|≤ 30s|10|
E7|100|1800|≤ 30s|10|
E8|100|2200|≤ 30s|10|
E9|100|2600|≤ 30s|10|

### 2.4. Eksperimenta veikšanas kārtība

1. Sagatavo testa vidi, produktu katalogu un desmit testa lietotāju kontus.
2. Katram dalībniekam sniedz vienādas rakstiskas uzdevuma instrukcijas, neatklājot risinājuma soļus.
3. Katrs dalībnieks izpilda E1–E9 kombinācijas mainītā secībā, lai mazinātu iemācīšanās efektu. Pirms katra uzdevuma atjauno sākuma stāvokli.
4. Reģistrē uzdevuma sekmes K2. Ja dalībniekam nepieciešama palīdzība, pārsniegts 10 minūšu limits vai plāns pārsniedz budžetu, mēģinājums ir nesekmīgs.
5. Katrā kombinācijā papildus veic 10 standartizētus plāna ģenerēšanas un analīzes mērījumus (K1), neatkarīgi no lietojamības testa sekmēm. Analīzei izmanto attiecīgās kombinācijas iepriekš saglabātu plānu. Ja rezultāts netiek saņemts 30 s laikā, kritērijs nav izpildīts.
6. Apkopo rezultātus un salīdzina ar mērķa vērtībām.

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

### 2.5. Papildu testa scenāriji

T1–T9 ir atsevišķas funkcionālās pārbaudes un neaizstāj pilno eksperimenta kombināciju tabulu. BMI scenāriju sagaidāmo iznākumu precizē pēc sistēmas definētajām ievades robežām.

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

### 2.6. Mērījumu rezultātu novērtēšana

**K1:** katram E1–E9 mēģinājumam reģistrē abu darbību laikus. Apkopo maksimālo laiku katrai darbībai; kritērijs izpildīts tikai tad, ja neviens mērījums nepārsniedz 30 s un visi rezultāti saņemti.

**K2:** sekmīgo mēģinājumu skaitu dala ar visu mēģinājumu skaitu un reizina ar 100 %. Kopā nepieciešami vismaz 81 no 90 sekmīgiem mēģinājumiem. Atsevišķi norāda arī katras kombinācijas rezultātu.

### Eksperimenta rezultātu piemērs 

| Kombinācija | Ģenerēšana, max (s) | K1 izpildīts | K2 sekmīgi / kopā | K2 (%) |
|---|---:|---|---|---:|
| E1 | 27 | Jā | 10/10 | 100 % |
| E2 | 28 | Jā | 10/10 | 100 % |
| E3 | 32 | Nē | 10/10 | 100 % |
| E4 | 28 | Jā | 10/10 | 100 % |
| E5 | 27 | Jā | 10/10 | 100 % |
| E6 | 26 | Jā | 10/10 | 100 % |
| E7 | 28 | Jā | 10/10 | 100 % |
| E8 | 27 | Jā | 10/10 | 100 % |
| E9 | 29 | Jā | 10/10 | 100 % |

**Secinājumi:** mazākā budžeta un lielākā kaloriju mērķa kombinācijā E3 plāna ģenerēšana pārsniedz 30 s, tādēļ K1 nav izpildīts. Kopējais lietojamības rādītājs sasniedz 100 %, E3 kombinācijā būtu prioritāri jāuzlabo plānošanas ātrums , daudz kalorijas un mazs budžets.




