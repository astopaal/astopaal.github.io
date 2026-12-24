# Tasarım yönü

Yönü site sahibi seçti (23 Aralık 2026): siyah tonlar, Christmas teması, "karlı orman", Türkçe ve İngilizce. Önceki apartmanlı sürüm ayrı klasörde duruyor.

Reading this as: hem işveren hem müşteri için yazılım mühendisi portfolyosu, linol baskı bir gece ormanı dilinde.

Dial: ENERGY 3 / RHYTHM 3 / MOTION 2

## Fikir

Sayfa, gece ormanında aşağı inen bir patika. Kırmızı külahlı bir Noel cücesi kızağıyla okuyucuyla birlikte iner ve vardığı her projenin fenerini yakar. Patikanın sonunda ormanın tek süslü ağacı durur, iletişim oradadır.

LeetPay system design sayfası aynı ormanda ikinci bir patikadır. Orada kızaktaki paket ödemenin kendisidir ve yol hazine kulübesinde biter.

Orman resim dosyası değildir. Ağaçlar sayfa açılınca metinlerin çevresine dikilir, bu yüzden her ekran genişliğinde metnin olduğu yer açıklık olarak kalır.

## Kararlar ve nedenleri

| Karar | Neden |
| --- | --- |
| Siyah ağaç, kömür rengi kar | Site sahibi siyah ton istedi; siyah siluet yalnızca kendinden açık bir zeminde ağaç gibi okunur |
| Kırmızı | Tek vurgu: cücenin külahı, ağaç süsleri ve ana buton |
| Fener sarısı | Yalnızca yanan ışık ve klavye odağı |
| Yeşil yalnızca son ağaçta | Bütün orman siyah olduğu için varış noktası renkle belli olur |
| Vollkorn, kalın | Harfleri oyulmuş gibi kalın ve keskin; ağaçların linol baskı çizgisiyle aynı dil |
| Alegreya Sans | Elle yazılmış hissi veren sade gövde yazısı; Türkçe karakterleri tam |
| Adın önünde ağaçlar | Ad ormanın içinde dursun, üstüne yapıştırılmış gibi olmasın |
| Metin solda, sağda, solda | Patika yön değiştirdiği için; kart ızgarası yok |
| Yön tabelası | Küçük uygulamalar patikadan ayrılan yollar; tabela bu yüzden var, süs değil |
| Giriş cümlesi Vollkorn ile, büyük | Sayfada okunacak ilk şey o; unvan hemen altında küçük durur |
| Hazine kulübesi | Paranın son durağı; süslü ağaç yalnızca ana sayfaya ait kalır |
| Parça şeması tabelalarla | Ok yönleri verinin gerçek akışı; telefonda yan yana sığmadığı için yukarıdan aşağı döner |
| Fener ışığı | Işık halesi yalnızca varılan duraklarda, nerede olduğunu gösterir |

## Renkler

| Token | Değer | Kullanım |
| --- | --- | --- |
| night | `#07080a` | gökyüzü, ağaç gövdesi |
| ground | `#161a20` | gece karı, metin zemini |
| path | `#272d36` | patika |
| snow | `#cfd6de` | yağan kar, ay |
| text | `#eef1f4` | ana metin |
| soft | `#cbd1d8` | ikinci paragraf |
| lantern | `#ffb454` | fener, klavye odağı |
| red | `#c62f26` | külah, süsler, ana buton |
| pine | `#1f5a3c` | patikanın sonundaki ağaç |
| wood | `#33271f` | tabela, fener direği |

## Hareket

- Cüce kaydırmayla birlikte yürür. Amaç: sayfanın neresinde olunduğunu göstermek.
- Fenerler cüce vardığında yanar ve yanık kalır. Amaç: okunan yolu işaretlemek.
- Kar sürekli yağar, çünkü temanın kendisi bu. "Karı durdur" düğmesi durdurur. Taneler soluktur, fener ışığındaki yazının önünden geçerken bile kontrast 4.5'in altına inmez.
- `prefers-reduced-motion` açıksa kar durmuş başlar, cüce yürümez, durak durak yer değiştirir.
