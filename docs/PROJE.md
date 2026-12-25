# Öğrenci Asistanı: proje raporu

22 Aralık 2026. Bu dosya, claude.ai'daki planlama sohbetinden VS Code'daki Claude Code'a devirdir.

**İşaretler:** "Karar" İlker'le kesinleşti. "Öneri" Claude'un varsayımıdır, İlker ayrıca onaylamadı; değişebileceği için kodda tek yerde tut.

## 1. Şu anki durum

**Yapıldı**
- Ürün kapsamı ve veri kuralları kararlaştırıldı (30 Kasım 2026).
- İlker uzmanlarla görüştü. Önce arayüzün, sonra diğer özelliklerin yapılması önerildi.
- React Native + Expo seçildi (22 Aralık).
- Dört ana ekranın tıklanabilir taslağı hazırlandı ve İlker beğendi (22 Aralık).

- Expo SDK 58 projesi kuruldu, İlker'in Expo Go'su SDK 58 (22 Aralık). Bilgisayara Node.js 26 LTS kuruldu.
- Renk, yazı tipi ve dil dosyaları (TR + EN), üç sekmeli ana menü ve Çalış ekranı yapıldı (22 Aralık). 
- İlker uygulamayı telefonunda Expo Go ile açtı (25 Aralık).
- GitHub deposu kuruldu, şimdilik özel: https://github.com/yektaemirkopan/ogrenci-asistani (25 Aralık).
- Veritabanı tabloları, geçişler ve Çalış ekranının veri bağlantısı yapıldı (25 Aralık). İlker telefonunda sorunsuz açtı.
- Ders ve konu seçimi, ekleme yapıldı (25 Aralık). Ad değiştirme, silme ve birleştirme yok.
- Oturum ekranı yapıldı: süre, duraklatma, mola, ders değiştirme, uygulama kapanınca kurtarma (25 Aralık). İlker telefonunda sorunsuz denedi.
- Sonuç girişi, saat düzeltme ve kaydedildi ekranı yapıldı (25 Aralık).
- Arşive soru ekleme (kamera ve galeri) ve Yanlışlarım listesi yapıldı (25 Aralık).
- Yanlışlarım tamamlandı: arama, filtre, soru ayrıntısı, tekrar deneme, geri alma. Sonuç ekranına oturum silme eklendi (25 Aralık). Soru silme ve Son silinenler eklendi (25 Aralık).
- Rapor yapıldı: aralıklar, süre grafiği, sonuçlar, dersler, arşiv özeti, oturum listesi (25 Aralık). İlker telefonunda sorunsuz denedi.
- README (TR + EN) ve MIT lisansı eklendi (25 Aralık).
- Üç sekme İlker'in yeni tasarımına göre yenilendi (25 Aralık). Oturum ekranı da aynı görünüme uyarlandı.
- Uygulama simgesi ve açılış ekranı eklendi: yeşil zeminde açık kitap ve saat, kaynağı `docs/yeni-arayuz/simge.svg` (Karar, 25 Aralık). Gerçek telefonda ancak kurulum dosyasıyla görülebilir, henüz denenmedi.

**Yapılmadı**
- Hesap ve bulut senkronu: tasarımı yazıldı (`docs/superpowers/specs/2026-12-25-cloud-sync-design.md`), İlker'in onayını bekliyor. Kod yok.
- Taslak gerçek bir telefonda denenmedi, öğrencilere de henüz gösterildiği bilinmiyor.

**Sıradaki iş:** Büyük yazı, ekran okuyucu ve eski Android telefon denemesi. Tasarım onaylanınca bulut senkronunun telefon hazırlığı. Ayrıntı 6. bölümde.

**Kod yapısı (öneri):** Sekmeler `src/app/(tabs)/` içinde, JavaScript sekmeleriyle (`Tabs`). Oturum, sonuç ve soru ekranları sekmelerin üstüne kök Stack'e eklenir, böylece sekme çubuğu gizlenir. Dil dosyaları `src/i18n/`, tema `src/theme/`, veritabanı geçişleri ve sorguları `src/db/`, saf hesaplar ve testleri `src/lib/`.

## 2. Ürün

- Hedef kullanıcı: lise (hazırlık dahil) ve üstü, 13+. YKS, AP ve üniversite öğrencileri. İlk kullanıcı İlker'in kendisi, kendi AP dersleriyle.
- Android ve iOS. Türkçe ve İngilizce. Düşük donanımlı Android telefonlarda da akıcı olmalı.
- Müfredattan bağımsız: dersleri ve konuları öğrenci tanımlar. Zorunlu dönem yapısı yok, filtreleme tarihle yapılır.
- Öğrenci yalnız kendi geçmişiyle karşılaştırılır.
- Açık kaynak. MIT lisansı (Karar, 25 Aralık), telif sahibi olarak GitHub kullanıcı adı yazılı. README TR ve EN, yapay zekâ araçlarının katkısını açıkça belirtir.

### Sürümler

| Sürüm | İçerik |
|---|---|
| **0.1** | E-posta kaydı ve kullanıcı ID, ders/konu, kronometre, toplu doğru/yanlış/boş kaydı, elle soru arşivi, raporlar, basit bulut senkronu, TR + EN |
| 0.2 | Yapay zekâ (yalnız metin) ve kota, sohbet, sesli komut, OCR, soru kesme, belge arşivi, yedekleme |
| 0.3 | Takvim, görevler, gelişmiş raporlar, rehberlik, pilot geri bildirimleri |
| 1.0 | Mağaza yayını |

**Sonraya bırakıldı, 0.1'e ekleme:** kilit ekranından yönetim, uzun oturum hatırlatması, aralıklı tekrar sistemi, dönem ekranı, tek işlemle dışa aktarma, cihazlar arası görsel aktarımı, masaüstü sürüm.

**Vazgeçildi:** Kullanıcı kimliğini blockchain ile doğrulama fikri (22 Aralık).

## 3. Veri

### Kararlar

- Veritabanı ana kaynaktır. Markdown yalnız dışa aktarma biçimidir.
- Çakışmada en son değişiklik geçerlidir.
- Konu adı tek yerde değişir, eski kayıtlar kendiliğinden güncellenir. Aynı anlama gelen konular birleştirilebilir.
- Bir soru birden fazla konu taşıyabilir.
- Görsel cihazda yoksa soru kaydı silinmez ve hata verilmez.

| Veri | Cihaz | Bulut |
|---|---|---|
| Orijinal belge, soru görseli | Var | **Yok** |
| Soru bilgisi ve etiketler | Var | Var |
| Oturumlar, denemeler, istatistik | Var | Var |

### Tablolar

`src/db/migrations.ts` içinde kurulu. Telefona ulaşmış bir geçiş değiştirilmez, yenisi eklenir.

`settings` dışındaki tüm tablolarda: `id` (cihazda üretilen UUID), `created_at`, `updated_at`, `deleted_at` (boşsa silinmemiş).

| Tablo | Alanlar |
|---|---|
| `topics` | `name`, `parent_id` (boşsa ders, doluysa konu veya alt konu) |
| `sessions` | `topic_id`, `group_id`, `started_at`, `ended_at` (boşsa sürüyor), `correct`, `wrong`, `blank` |
| `session_breaks` | `session_id`, `kind` (`pause` veya `rest`), `started_at`, `ended_at` |
| `questions` | `code` (ör. MAT-000125, yalnız gösterim için), `image_uri`, `difficulty`, `note` |
| `question_topics` | `question_id`, `topic_id` |
| `attempts` | `question_id`, `session_id` (varsa), `attempted_at`, `result` (`correct`, `wrong`, `blank`), `duration_ms` (isteğe bağlı) |
| `settings` | `key`, `value`, `updated_at`. Yalnız cihazda kalır, eşitlenmez. Son seçilen konu burada durur |

- `correct`, `wrong`, `blank` sonuç girilene kadar boştur. Konu çalışmasında 0 yazılır. (Karar, 25 Aralık)
- `difficulty`: `easy`, `medium`, `hard`.
- `image_uri` tam yol değil, uygulama klasörü içindeki yoldur (`questions/<id>.jpg`). iOS klasörün yerini güncellemede değiştirebilir.
- `group_id`: tek oturuşta ders değiştirilince oluşan kayıtları birbirine bağlar.
- Başlat'a basıldığı anda kayıt veritabanına yazılır. Uygulama kapanıp açılınca `ended_at` boş olan oturum bulunur ve ekran oradan sürer.
- `code` iki cihazda çakışabilir. Kayıtları birbirine bağlamak için hep `id` kullan.

### Hesaplar

- Süre = bitiş − başlangıç − duraklama ve molalar. (Karar)
- Boş = soru sayısı − doğru − yanlış. Öğrenci boşu elle girmez. (Öneri)
- Başarı = doğru ÷ (doğru + yanlış). Boşlar ayrı gösterilir, payda sıfırsa oran gösterilmez. (Öneri, tek fonksiyonda tut)
- Örnek: 100 soruluk oturum, 80 doğru, 20 yanlış. 20 yanlış arşive eklenirse toplam 100 kalır, 120 olmaz.
- Raporda çözülen soru sayısı oturumlardan gelir. Arşiv ayrı gösterilir: farklı soru sayısı ve deneme sayısı.

## 4. Ekranlar

`docs/taslak/` içindeki görüntülere bak. Davranışın ayrıntısı `taslak-kaynak.dc.html` dosyasında. Bu dosya claude.ai'ın tasarım aracı için yazıldı: tarayıcıda tek başına açılmaz ve React Native'e kopyalanmaz. Ölçü, metin ve mantık için kaynak olarak oku. İçindeki kayıtlar uydurma örnek veridir, uygulamaya taşıma.

Canlı taslak: https://claude.ai/artifact/RdKh5c59SZ89MF3t8MPhC3 (yalnız İlker'in hesabıyla açılır)

### Ana menü

Altta üç sekme: **Çalışma**, **Hatalar**, **Rapor**. Oturum, sonuç girişi, kaydedildi, soru ayrıntısı ve soru ekleme ekranlarında sekmeler gizlenir.

### Çalış (`01-calis.png`)

- Üstte son seçilen ders ve konu, "Değiştir" ve büyük "Başlat" düğmesi.
- Altta bugünün toplam süresi, soru sayısı ve oturumları. Oturuma dokununca sonuç ve saat düzeltilir.
- "Değiştir" alttan açılan bir seçim açar (`04-ders-secimi.png`): dersler, konular ve yeni konu ekleme. Taslakta yeni ders ekleme yoktu, uygulamaya eklendi. Hazır ders gelmez. Konu seçmek isteğe bağlıdır. Aynı ad (büyük/küçük harf farkı sayılmaz) ikinci kez eklenmez. Kutuda yazılı kalan ad Seç'e basınca eklenir. (Karar, 25 Aralık)

### Oturum (`02-oturum.png`, `03-mola.png`)

- Açık ekran, yeşil kartta büyük süre (durunca kart açık renk olur, durum yazıyla da belirtilir), Duraklat, Mola ver, Ders değiştir, Bitir.
- Duraklat ve mola çalışma süresini durdurur. Mola süresi ayrıca gösterilir. (Öneri)
- Ders değiştirince o anki ders kapanır, yeni ders için kayıt başlar. Bitince her ders için ayrı sonuç girilir. (Öneri)

### Sonuç girişi (`05-sonuc.png`)

- Soru sayısı, doğru ve yanlış: hem eksi/artı düğmesi hem klavye. Boş kendiliğinden hesaplanır.
- Doğru + yanlış, soru sayısını geçerse açık bir uyarı çıkar ve kaydetme kapanır.
- Hiç soru girmeden kaydedilebilir, konu çalışması sayılır.
- "Saati düzelt" ile başlangıç ve bitiş değişir. Bitiş başlangıçtan küçükse ertesi gün kabul edilir.
- Bitir'e basılınca oturum hemen kapanmış olarak yazılır. Uygulama sonuç girilmeden kapanırsa kayıt "Sonuç girilmedi" olarak kalır ve listeden girilir.
- İlk derste "Oturuma dön" ile geri dönülebilir. Oturum duraklatılmış açılır, sonuç ekranında geçen süre sayılmaz.
- Gelecekteki bir bitiş saati kabul edilmez.
- Soru ekranındaki "Soruyu sil" onay sorar. Kayıt "silindi" diye işaretlenir, denemeleri sayılmaz, oturum toplamları değişmez. Soru 30 gün "Son silinenler"de bekler ve fotoğrafıyla geri getirilebilir. Süre dolunca ya da "Kalıcı olarak sil" denince fotoğraf dosyası silinir, `image_uri` boşaltılır, işaretli kayıt kalır. (Karar, 25 Aralık)
- "Oturumu sil" onay sorar. Kayıt "silindi" diye işaretlenir, oturumdan arşive eklenen sorular kalır. (Karar, 25 Aralık)

### Kaydedildi (`06-kaydedildi.png`)

Kayıt özeti. Yanlış veya boş varsa arşive soru ekleme önerilir. Raporu gör ya da Bitti.

### Soru ekle (`07-soru-ekle.png`)

Fotoğraf, ders ve konu, sonuç (yanlış veya boş), zorluk. Oturumdan gelindiyse toplamın değişmeyeceği yazılır. Fotoğraf uygulamanın kendi klasörüne kopyalanır.

### Hatalar (`08-yanlislarim.png`, `09-soru.png`)

- Arama (ders, konu, numara) ve ders filtresi. Soru metninde arama OCR ile 0.2'de.
- Bekleyen, Çözülen, Tümü. Bekleyen = son denemesi doğru olmayan soru. (Öneri)
- Soruda denemeler tarih sırasıyla listelenir. Doğru, Yanlış veya Boş'a dokununca yeni deneme eklenir ve "Geri al" çıkar.

### Rapor (`10-rapor.png`, `11-rapor-dersler.png`)

- Gün, Hafta (son 7 gün), Ay (son 30 gün), Özel aralık.
- Toplam süre ve bir önceki eşit aralıkla fark. Günlük süre grafiği, sütuna dokununca o günün süresi.
- Oturum başladığı güne sayılır. 31 günden uzun aralıkta her sütun bir ya da daha çok haftadır.
- En altta aralığın oturumları listelenir, eski oturumlar buradan düzeltilir ve silinir. (Karar, 25 Aralık)
- Doğru, yanlış, boş dağılımı ve başarı oranı. Derse dokununca konuları açılır. Altta arşiv özeti.

## 5. Görünüm

Yeni görünüm İlker'in `docs/yeni-arayuz/calisma.png` tasarımına göre yapıldı (Karar, 25 Aralık). Üç sekme bu tasarıma uyar. `docs/taslak/` ekranların ne yaptığını gösterir, renk ve yerleşimde yeni tasarım geçerlidir.

| Kullanım | Renk |
|---|---|
| Zemin | `#FBFDFB` |
| Kart | `#FFFFFF`, çevresinde `#DCE8E2` çizgi |
| Özet kartı, ana düğme, seçili düğme | `#12806A`, üstünde beyaz yazı |
| Simge kutusu, tarih, seçili sekme | `#E4F2EC` |
| Ana yazı, geri alma çubuğu | `#12302B` |
| İkincil yazı | `#3F524D`, küçük yazıda `#4A5D57` |
| Seçilmemiş düğme | `#E1EDE7` |
| Oturum süresi kartı | çalışırken `#12806A`, dururken `#E4F2EC` |
| Doğru | `#12806A` |
| Yanlış | grafikte `#D9622B`, beyaz yazılı düğmede `#C2501C` |
| Boş | grafikte `#7F928B`, beyaz yazılı düğmede `#5F726B` |

Bütün yazılar Inter. Bilinen derslerin (Matematik, Fizik gibi) kendi simgesi var, diğerleri kitap simgesi alır (`src/lib/subject-look.ts`). Sürenin rakamları eşit genişlikte olmalı, yoksa sayarken titrer.

Taslaktaki "Aa" düğmesi büyük yazıyı denemek içindi. Uygulamada telefonun kendi yazı boyutu ayarına uymak yeterli.

## 6. Yol haritası

İlker'in hedefi: 3-4 haftada yapay zekâ dışındaki arayüz, telefondaki veritabanıyla gerçekten çalışsın.

**1. hafta: kurulum ve ana menü**
- [x] Taslak
- [x] Expo projesi
- [x] Git (ilk commit), GitHub deposu
- [x] README, lisans
- [x] Renk, yazı ve dil dosyaları (TR + EN)
- [x] Üç sekmeli ana menü ve Çalış ekranı
- [x] Veritabanı tabloları ve geçişler

**2. hafta: oturum ve sonuç**
- [x] Ders ve konu seçimi, ekleme
- [x] Oturum ekranı, uygulama kapanınca kurtarma
- [x] Sonuç girişi, geçmiş oturumu düzeltme

**3. hafta: arşiv**
- [x] Fotoğraf çekme ve saklama, soru ekleme
- [x] Yanlışlarım, arama, filtre, tekrar deneme

**4. hafta: rapor**
- [x] Raporlar ve grafik
- [ ] Büyük yazı, ekran okuyucu ve eski Android telefon denemesi

**Sonra:** e-posta kaydı, bulut senkronu, 0.1 kabul testi. Genel hedef mart ortası, mayıstaki AP sınavlarından önce. Bu bir taahhüt değil.

### 0.1 ne zaman biter?

1. İnternetsiz çalışma kaydı oluşturulabiliyor.
2. Telefon ekranı kapanınca süre kaybolmuyor.
3. Doğru ve yanlış istatistikleri hatasız.
4. Geçmiş kayıtlar düzenlenebiliyor.
5. Güncellemede veri kaybolmuyor.
6. Türkçe ve İngilizce arayüz çalışıyor.
7. Hiçbir işlem yapay zekâ gerektirmiyor.
8. Gerçek bir öğrenciyle kullanım testi yapıldı.

## 7. Kurulum notları

22 Aralık 2026'da kontrol edildi:
- npm'deki güncel Expo SDK 58 (React Native 0.88). Node.js 22.13+, 24.3+ ya da 26+ gerekiyor. 23 ve 25 desteklenmiyor.
- **Expo Go yalnız tek bir SDK sürümünü açar.** Projeyi kurmadan önce İlker'den telefonundaki Expo Go'nun desteklediği SDK sürümünü iste ve projeyi onunla kur. Uyuşmazsa: https://docs.expo.dev/troubleshooting/expo-go-version-mismatch/
- iPhone'da Expo Go için ücretsiz Expo hesabı gerekiyor. Bilgisayarda ve telefonda aynı hesapla giriş yapılmalı.
- `create-expo-app` dolu klasöre kurmaz. Projeyi geçici bir alt klasöre kur, sonra içindekileri (gizli dosyalar dahil) köke taşı. `CLAUDE.md` ve `docs/` dosyalarının üzerine yazma. SDK 58 şablonu denendi: `AGENTS.md`, `.claude` ve `.git` da oluşturuyor. Bunları koru, `CLAUDE.md` sonuna `@AGENTS.md` satırını ekle.

## 8. Açık konular

- Başarı oranı formülü ve 4. bölümdeki öneriler İlker'in son onayını bekliyor. Taslağı 3-5 öğrenciye gösterip "20 soru çözdün, 3 yanlışın var, kaydet" denecek ve takıldıkları yer not edilecek.
- Bulut hizmeti Supabase, bölge Frankfurt, hesap isteğe bağlı (Karar, 25 Aralık). Açık kalanlar tasarım belgesinde: yayımlanabilir anahtar kuralı, e-posta hizmeti, yedek.
- KVKK: aydınlatma metni, silme hakkı, saklama süresi, sunucunun ülkesi, 18 yaş altı için ebeveyn izni. E-posta kaydı yayına çıkmadan çözülmeli.
- Telefonun kendi yedeği (iCloud, Google) uygulama klasörünü ve soru fotoğraflarını da kapsayabilir. "Görseller yalnız cihazda kalır" kuralı için mağaza sürümünden önce karar verilmeli.
- Soru kesme ve OCR ayrıntıları (0.2).
- Rakip araştırması doğrulanmadı, "tek" veya "ilk" gibi iddialar kullanma.
