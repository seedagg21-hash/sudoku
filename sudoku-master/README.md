# Sudoku

Tarayicida calisan, modern arayuze sahip bir Sudoku oyunu. Proje saf `HTML`, `CSS` ve `JavaScript` ile gelistirildi; ek kurulum, paket yoneticisi veya build adimi gerektirmez.

## Proje Ozeti

Bu uygulama kullaniciya tek sayfada oynanabilen bir Sudoku deneyimi sunar. Oyun baslangicinda zorluk secilebilir, sure takip edilir, not modu ile aday sayilar tutulabilir ve oyun JSON dosyasi olarak kaydedilip tekrar yuklenebilir.

## Ozellikler

- Saf frontend yapi: `index.html`, `style.css`, `sudoku.js`
- Tarayicida dogrudan calisan tek sayfa uygulama
- Kolay, Normal ve Zor seviye secenekleri
- Rastgele Sudoku tahtasi uretimi
- Secili hucre, iliskili hucre ve ayni sayi vurgulari
- Hatali girislerde cakisma gosterimi
- Not modu
- Geri alma mekanizmasi
- Sayac, ilerleme yuzdesi ve kalan rakam takibi
- Oyunu JSON olarak kaydetme ve dosyadan geri yukleme
- Kazanma modali ve konfeti animasyonu

## Kullanilan Teknolojiler

- `HTML5`
- `CSS3`
- `Vanilla JavaScript`

## Calistirma

Projeyi calistirmak icin asagidaki yontemlerden biri yeterlidir:

### 1. Dogrudan acma

`index.html` dosyasini tarayicida acin.

### 2. Yerel sunucu ile calistirma

Editor icinden Live Server benzeri bir arac kullanabilir veya basit bir yerel sunucu baslatabilirsiniz.

Ornek:

```powershell
python -m http.server 8000
```

Ardindan tarayicida `http://localhost:8000` adresini acin.

## Oynanis

1. Oyun acilisinda zorluk seviyesini secin.
2. Tahtadan bir hucre secin.
3. Klavyeden veya sag paneldeki tuslardan 1-9 arasinda bir rakam girin.
4. Gerekirse not modunu acarak aday sayilar ekleyin.
5. Tum satir, sutun ve 3x3 kutulari kurallara uygun bicimde tamamlayin.

## Kisayollar

- `Arrow Keys` / `W A S D`: hucreler arasinda gezinme
- `1-9`: rakam girme
- `0`, `Delete`, `Backspace`: hucre temizleme
- `U`: geri alma
- `N`: not modunu acma veya kapatma
- `Esc` / `P`: oyunu duraklatma

## Kaydetme ve Yukleme

- `Oyunu Kaydet` butonu mevcut oyunu JSON dosyasi olarak indirir.
- `Oyunu Yukle` butonu daha once kaydedilen JSON dosyasini geri acar.

## Dosya Yapisi

```text
.
|-- index.html
|-- style.css
|-- sudoku.js
`-- README.md
```

## Gelistirme Notlari

- Oyun mantigi, tahta uretimi ve kullanici etkilesimleri [`sudoku.js`](./sudoku.js) dosyasinda bulunur.
- Arayuz yapisi [`index.html`](./index.html) dosyasinda tanimlanir.
- Gorsel tasarim ve responsive davranis [`style.css`](./style.css) dosyasinda yer alir.

## Olasi Iyilestirmeler

- Cozum tekilligini garanti eden bulmaca uretimi
- Hata sayaci veya ipucu sistemi
- `localStorage` ile otomatik kayit
- Ses efektleri ve erisilebilirlik iyilestirmeleri
