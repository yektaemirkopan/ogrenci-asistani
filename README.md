# Öğrenci Asistanı

[English](README.en.md)

Lise ve üstü öğrenciler (13+) için ücretsiz, reklamsız ve açık kaynaklı çalışma takibi ve soru arşivi uygulaması. Çalışma süreni ve sonuçlarını kaydeder, yanlışlarını arşivler, gelişimini kendi geçmişinle karşılaştırırsın. Soru çözdürmez, seni başkalarıyla karşılaştırmaz.

> **Durum:** Geliştiriliyor. Henüz mağazalarda yok, 0.1 sürümü hazırlanıyor.

## Neler yapıyor?

- **Çalış:** Kendi derslerini ve konularını eklersin. Oturumda duraklatma, mola ve ders değiştirme var. Uygulama kapansa da süre kaybolmaz.
- **Sonuç:** Soru sayısını, doğruyu ve yanlışı girersin, boş kendiliğinden hesaplanır. Saatleri ve sonucu sonradan düzeltebilirsin.
- **Yanlışlarım:** Yanlış ya da boş bıraktığın soruların fotoğrafını arşivler, tekrar çözdükçe yeni deneme eklersin.
- **Rapor:** Günlük, haftalık, aylık ya da seçtiğin aralıkta süre, başarı oranı ve ders dağılımı.
- Türkçe ve İngilizce. Uygulama telefonunun diline göre açılır.

Tasarım taslağından ekranlar (içindeki kayıtlar örnektir):

<img src="docs/taslak/01-calis.png" width="220" alt="Çalış ekranı taslağı"> <img src="docs/taslak/08-yanlislarim.png" width="220" alt="Yanlışlarım ekranı taslağı"> <img src="docs/taslak/10-rapor.png" width="220" alt="Rapor ekranı taslağı">

## Verilerin

Kayıtlar ve soru fotoğrafları telefonunda durur. Uygulama şu an internete veri göndermiyor ve hesap istemiyor. 0.1 için kayıtların (fotoğraflar hariç) isteğe bağlı bir hesapla eşitlenmesi planlanıyor.

## Bilgisayarında çalıştır

Node.js (22.13+, 24.3+ ya da 26+) ve telefonunda SDK 58'i destekleyen [Expo Go](https://expo.dev/go) gerekir.

```bash
git clone https://github.com/yektaemirkopan/ogrenci-asistani.git
cd ogrenci-asistani
npm install
npx expo start
```

QR kodu telefonunla okut. iPhone'da, bilgisayarda (`npx expo login`) ve Expo Go'da aynı ücretsiz Expo hesabıyla giriş yapman gerekir. Windows PowerShell `npx`'i engellerse `npx.cmd` yaz.

Kontroller:

```bash
npm run typecheck
npm run lint
npm test
```

## Kod yapısı

React Native, Expo, TypeScript, Expo Router ve SQLite kullanılıyor.

| Klasör | İçerik |
|---|---|
| `src/app/` | Ekranlar ve gezinme |
| `src/features/`, `src/components/` | Ekran parçaları |
| `src/db/` | Veritabanı geçişleri ve sorgular |
| `src/lib/` | Süre, sonuç ve rapor hesapları |
| `src/i18n/` | Türkçe ve İngilizce metinler |
| `docs/PROJE.md` | Kararlar, veri modeli ve yol haritası |

## Yapay zekâ katkısı

Bu projenin kodunun ve belgelerinin büyük kısmı Anthropic'in Claude Code aracıyla yazıldı. Ürün kararlarını geliştirici verir ve uygulamayı kendi telefonunda dener. Yapay zekânın katkı verdiği commit'lerde bu ayrıca belirtilir. Uygulamanın içinde yapay zekâ yok.

## Lisans

[MIT](LICENSE)
