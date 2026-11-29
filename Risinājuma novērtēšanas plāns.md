# Risinājuma novērtēšanas plāns

## 1. daļa: Vai funkcija darbojas, kā paredzēts?

Mērķis: Novērtēt, vai sistēmas galvenās funkcionalitātes darbojas pareizi un atbilst lietotāja vajadzībām.

### Lietotāja stāsts Nr. 1
Klients vēlas apskatīt tikai veģetārās opcijas, jo jāmaksimizē klientu daudzveidību (Prioritāte: 2).

| Nr. | Akceptēšanas kritērijs | Kā pārbaudīsim |
| :--- | :--- | :--- |
| 1.1 | Aktivizējot veģetāro opciju filtru, sarakstā tiek parādītas tikai opcijas ar atzīmi «Veģetārs» | Manuāla pārbaude |
| 1.2 | Atspējojot veģetāro opciju filtru, atkal tiek parādīts pilns pieejamo opciju saraksts | Manuāla pārbaude |
| 1.3 | Ja veģetāru opciju nav, tiek parādīts saprotams paziņojums, nevis tukša/kļūdaina lapa | Manuāla pārbaude |

### Lietotāja stāsts Nr. 2
Klients vēlas piereģistrēties, jo vēlas, lai tā izvēles tiktu saglabātas (Prioritāte: 1).

| Nr. | Akceptēšanas kritērijs | Kā pārbaudīsim |
| :--- | :--- | :--- |
| 2.1 | Ievadot korektus reģistrācijas datus un saglabājot izvēles, lietotāja konts un izvēles saglabājas arī pēc atkārtotas pieslēgšanās | Manuāla pārbaude |
| 2.2 | Mēģinot reģistrēties ar jau aizņemtu e-pastu vai nepilnīgiem/nepareiziem datiem, tiek parādīts kļūdas ziņojums un konts netiek izveidots | Automātisks tests |
| 2.3 | Izvēļu atjaunināšana pēc reģistrācijas saglabā jaunākās vērtības | Manuāla pārbaude |

### Lietotāja stāsts Nr. 3
Klients vēlas saplānot sev diētu, jo grib veselīgāku dzīves stilu (Prioritāte: 1).

| Nr. | Akceptēšanas kritērijs | Kā pārbaudīsim |
| :--- | :--- | :--- |
| 3.1 | Izvēloties maltītes/parametrus un saglabājot plānu, tiek izveidots un attēlots diētas plāns | Manuāla pārbaude |
| 3.2 | Diētas plānā iekļautās opcijas atbilst lietotāja norādītajiem parametriem | Manuāla pārbaude |
| 3.3 | Ja diētas plāns netiek saglabāts (piem., nav atlasīta neviena maltīte), lietotājs saņem brīdinājumu | Manuāla pārbaude |

### Lietotāja stāsts Nr. 4
Klients vēlas anilizēt diētu, jo vēlas izvēlēties labāko plānu sev (Prioritāte: 2).

| Nr. | Akceptēšanas kritērijs | Kā pārbaudīsim |
| :--- | :--- | :--- |
| 4.1 | Pieprasot diētas analīzi, tiek parādīts kopsavilkums par izvēlēto plānu | Manuāla pārbaude |
| 4.2 | Salīdzinot divus dažādus plānus ar zināmiem datiem, analīzes rādītāji sakrīt ar sagaidāmajiem aprēķiniem | Automātisks tests |
| 4.3 | Ja plānā nav datu, analīzes skatā tiek parādīts atbilstošs paziņojums bez kļūdām | Manuāla pārbaude |

### Lietotāja stāsts Nr. 5
Klients vēlas aprēķināt cik kalorijas tiek iegūtas no vienas maltītes, jo jānovērtē maltītes alternatīvas (Prioritāte: 3).

| Nr. | Akceptēšanas kritērijs | Kā pārbaudīsim |
| :--- | :--- | :--- |
| 5.1 | Atlasot sastāvdaļas, tiek aprēķināts un parādīts kopējais kaloriju skaits | Manuāla pārbaude |
| 5.2 | Pie zināmiem testa datiem, piem., maltīte ar 250 kcal + 150 kcal, aprēķinātais rezultāts ir 400 kcal | Automātisks tests |
| 5.3 | Ievadot nekorektu vērtību (piem., negatīvu skaitli vai tekstu), tiek parādīts kļūdas ziņojums | Manuāla pārbaude |
