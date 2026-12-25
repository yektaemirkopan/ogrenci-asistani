# Öğrenci Asistanı

Lise ve üstü öğrenciler (13+) için ücretsiz, reklamsız, açık kaynaklı çalışma takibi ve soru arşivi uygulaması. Öğrenci süresini ve sonuçlarını kaydeder, yanlışlarını arşivler, kendi gelişimini görür. Soru çözdüren bir uygulama değildir.

## Geliştirici

- Adı İlker. Lise öğrencisi ve ilk kullanıcı kendisi. Türkçe yaz, ona "İlker" diye hitap et.
- Yazılım öğreniyor: her adımda ne yaptığını ve nedenini birkaç cümleyle, terimleri açıklayarak anlat.
- Windows'ta VS Code kullanıyor, uygulamayı telefonunda Expo Go ile deniyor.

## Önce oku

- `docs/PROJE.md`: kararlar, veri modeli, ekran davranışları, yol haritası, açık konular, şu anki durum.
- `docs/taslak/`: İlker'in beğendiği tıklanabilir taslağın ekran görüntüleri ve kaynağı. Arayüz buna benzemeli.

Kararlar 22 Aralık 2026 tarihlidir. Bir kararı değiştirmek gerekiyorsa İlker'e sor, sonra `docs/PROJE.md` dosyasını güncelle.

## Teknoloji

- React Native + Expo, TypeScript, Expo Router. Kararlaştırıldı, başka framework önerme.
- Yerel veritabanı için öneri `expo-sqlite`. Paketleri `npm install` ile ekleme; Expo'nun kendi kurulum komutunu kullan (`AGENTS.md` içinde), böylece sürümler SDK'ya uyar.
- Expo projesi kurulunca `AGENTS.md` gelir. Silme, Expo kuralları için ona uy ve bu dosyanın sonuna `@AGENTS.md` satırını ekle.
- Expo hızlı değişiyor. API'yi hafızandan yazma, kurulu sürümün belgesine bak: https://docs.expo.dev
- Expo Go'da çalışmayan yerel (native) paket ekleme. Gerekirse önce İlker'e sor.

## Değişmez kurallar

1. 0.1'de yapay zekâ, sohbet ve sesli komut yok.
2. Kayıt, süre, arşiv ve istatistik internetsiz çalışır.
3. Süre sayaçla toplanmaz, zaman damgalarından hesaplanır. Uygulama kapansa da süre kaybolmaz.
4. Oturum, Soru, Deneme ve Konu ayrı kayıtlardır.
5. Oturuma bağlı arşiv sorusu oturumun soru sayısını artırmaz. Tekrar çözmek yeni bir denemedir.
6. Kayıt ID'si telefonda rastgele üretilir. Silinen kayıt yok edilmez, "silindi" diye işaretlenir.
7. Konular isimle değil ID ile bağlanır.
8. Belgeler ve soru görselleri yalnız cihazda kalır. Buluta ve yapay zekâya gönderilmez.
9. Sosyal özellik, sıralama, başkalarıyla karşılaştırma, reklam ve soru çözümü hiçbir sürümde yok.
10. API anahtarı ve gizli bilgi depoya veya uygulamaya konmaz.

## Kod düzeni

- Kod adları İngilizce, arayüz metinleri dil dosyalarında (TR ve EN). Ekrana doğrudan metin yazma.
- Hesaplar (süre, boş sayısı, başarı oranı, rapor toplamları) arayüzden ayrı, saf fonksiyonlarda durur ve test edilir.
- Yazı boyutu telefonun büyük yazı ayarıyla büyür. Düğmeler en az 44 pt, simge düğmelerin ekran okuyucu etiketi var. Renk tek başına anlam taşımaz.
- Veritabanı şeması sürüm numaralı geçişlerle (migration) değişir, güncellemede veri kaybolmaz.
- Küçük adımlarla ilerle. Her adımdan sonra tip kontrolünü ve testleri çalıştır, İlker'e telefonda neyi deneyeceğini söyle.

@AGENTS.md
