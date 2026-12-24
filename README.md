# astopaal.github.io

Samet Topal'ın portfolyosu. Derleme adımı yok, GitHub Pages dosyaları olduğu gibi yayınlar.

## Dosyalar

| Dosya | İçerik |
| --- | --- |
| `index.html`, `en/index.html` | Ana sayfa, Türkçe ve İngilizce |
| `leetpay/index.html`, `en/leetpay/index.html` | LeetPay system design sayfası, Türkçe ve İngilizce |
| `assets/style.css` | Renkler, yazı tipleri, yerleşim |
| `assets/forest.js` | Orman, patika, cüce, fenerler, son ağaç, kulübe ve kar |
| `DESIGN.md` | Tasarım kararları ve nedenleri |

Metin değişince iki dilin dosyasını da güncelle.

## Uygulama eklemek

`index.html` içindeki `signpost` bölümüne bir `<li>` ekle, aynısını `en/index.html` için de yap:

```html
<li>
  <h4 class="board">Uygulama adı</h4>
  <p>Ne işe yaradığı, bir iki cümle.</p>
  <p class="soft">Kullanılan teknolojiler</p>
</li>
```

Orman metnin çevresine kendisi dikilir, başka bir şey değiştirmek gerekmez.

## Yerelde açmak

```powershell
python -m http.server 4173 --bind 127.0.0.1
```

Sonra `http://127.0.0.1:4173` adresini aç.
