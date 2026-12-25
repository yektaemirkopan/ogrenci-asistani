# Veritabanı tasarımı

İlker 25 Aralık 2026'da onayladı.

## Amaç

2. haftadaki ders seçimi, oturum ve sonuç ekranlarının kayıtlarını telefonda saklayacak temel. Çalış ekranı boş örnek yerine veritabanından okur.

## Kapsam

- `docs/PROJE.md` 3. bölümdeki altı tablo ve yalnız cihazda kalan `settings` tablosu.
- Numaralı geçişler. Uygulama açılırken yalnız eksik olanlar çalışır.
- Çalış ekranı: bugün başlamış ve bitmiş oturumlar (en yeni üstte), son seçilen ders ve konu.
- Paketler: `expo-sqlite`, `expo-crypto`.

Kapsam dışı: ders seçimi, oturum ve sonuç ekranları, senkron, örnek veri.

## Kurallar

- Her kayıtta `id` (UUID), `created_at`, `updated_at`, `deleted_at`. Zamanlar 1970'ten beri milisaniye.
- `settings` istisnadır: `key`, `value`, `updated_at`. Eşitlenmez.
- `correct`, `wrong`, `blank` sonuç girilene kadar boştur (NULL). Konu çalışmasında 0 yazılır.
- Silinmiş kayıtlar ekranda görünmez. Silinmiş konu seçili ders olarak gösterilmez.
- Bir geçiş yarıda kalırsa tamamı geri alınır ve sürüm numarası artmaz.

## Yaklaşımlar

- **Doğrudan SQL (seçildi):** fazladan paket yok, SQL öğretici, altı tablo için yeterli. Satır tipleri elle yazılır.
- **Drizzle gibi bir ORM:** sorgularda tip güvenliği verir, ama ek paket, ek derleme ayarı ve öğrenme yükü getirir.

## Uygulayana bırakılan

Dosya düzeni, dizinler (index) ve test düzeneği. Testler gerçek bir SQLite üzerinde çalışmalı.
