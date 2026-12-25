# Hesap ve bulut senkronu: tasarım

25 Aralık 2026. Durum: İlker'in onayını bekliyor. Bu belge onaylanmadan kod yazılmaz.

**İşaretler:** "Karar" İlker'le kesinleşti. "Öneri" Claude'un seçimidir, bu belge onaylanınca karar olur.

## 1. Neden?

Telefon değişince, kaybolunca ya da bozulunca öğrencinin süre, sonuç ve arşiv kayıtları kaybolmamalı. İkinci bir telefonda da aynı kayıtlar görülebilmeli.

**Hedefler**
- İsteğe bağlı hesap. Hesap açmayan uygulamayı şimdiki gibi kullanır. (Karar)
- Uygulama internetsiz tam çalışır. Senkron bozulursa öğrencinin kayıt tutması etkilenmez.
- İki telefonda yapılan değişiklikler birleşir, hiçbir oturum ya da deneme sessizce kaybolmaz.

**Kapsam dışı:** soru fotoğraflarını eşitleme, Google/Apple ile giriş, şifre, uygulama kapalıyken arka planda eşitleme, anlık (canlı) eşitleme, paylaşım.

**Asla:** Fotoğraf dosyası ya da yolu telefondan çıkmaz. Kayıtlar yapay zekâya, reklama ya da başka kullanıcıya gitmez.

## 2. Kararlar

- Hizmet: Supabase, bölge: Central EU (Frankfurt). (Karar) Bölge proje açılırken seçilir, sonradan değişmez.
- Çakışmada en son değişiklik geçerlidir. (Karar, `docs/PROJE.md`)
- Gerçek kullanıcıya açılmadan önce 10. bölümdeki KVKK maddeleri tamamlanır.

## 3. Yaklaşımlar

| Yol | Artısı | Eksisi |
|---|---|---|
| **A. Kendi küçük senkronumuz** (seçilen) | Mevcut SQLite kodu aynı kalır, ne gittiği tamamen bizim elimizde, ek hizmet yok | Birleştirme kurallarını biz yazıp test ederiz |
| B. Hazır senkron kütüphanesi | Birleştirme kodu hazır gelir | Mevcut veritabanı kodu ona göre değişir, yeni bağımlılık ve belki ek hizmet gelir |
| C. Veritabanı dosyasını yedek olarak yüklemek | En kolayı | İki telefon birbirinin kaydını siler, hangi alanın gittiğini ayıramayız |

A'yı seçme nedeni: Kayıtlarımız baştan buna göre kuruldu. Kimlikler telefonda rastgele üretiliyor, silme işaretle yapılıyor, her kayıtta `updated_at` var.

## 4. Giriş

**Öneri:** E-posta ve 6 haneli kod. Şifre yok.

1. Öğrenci e-postasını yazar, aydınlatma metnini görür.
2. E-postasına gelen 6 haneli kodu uygulamaya yazar.
3. Hesap yoksa açılır, varsa giriş yapılır. Oturum telefonda açık kalır.

Şifre olmadığı için unutulmaz, çalınmaz ve ayrı bir "şifremi unuttum" ekranı gerekmez. Aynı işlem e-postayı da doğrular. Eksisi: her yeni girişte e-posta gelmesi gerekir.

- Kod varsayılan olarak 1 saat geçerlidir, yeni kod 60 saniyede bir istenebilir.
- Supabase varsayılan olarak bağlantı gönderir. Hem "Magic link or OTP" hem "Confirm sign up" şablonu yalnız kod gösterecek biçimde değiştirilir.
- Supabase'in hazır göndericisi saatte 2 e-posta gönderir ve yalnız proje ekibine ulaşır. Geliştirmede yeterlidir. Gerçek kullanıcılar için ayrı bir e-posta hizmeti (SMTP) gerekir, büyük olasılıkla bir alan adı da.

### Ekran

Çalışma sekmesinin üstüne hesap simgesi gelir, "Hesap" ekranını açar.

```
Giriş yapılmamış                    Giriş yapılmış
-----------------------------       -----------------------------
Hesap                               Hesap
Kayıtların yalnız bu telefonda.     ogrenci@ornek.com
Hesap açarsan telefonun değişse     Son eşitleme: bugün 18:20
de kaybolmaz. Fotoğraflar           Bekleyen değişiklik yok
her durumda telefonda kalır.
E-posta [______________]            [ Şimdi eşitle ]
[ Kod gönder ]                      Çıkış yap
                                    Hesabı sil
```

## 5. Hangi veri gider?

| Kayıt | Giden alanlar |
|---|---|
| `topics` | `name`, `parent_id`, `merged_into` (yeni, 7. bölüm) |
| `sessions` | `topic_id`, `group_id`, `started_at`, `ended_at`, `correct`, `wrong`, `blank` |
| `session_breaks` | `session_id`, `kind`, `started_at`, `ended_at` |
| `questions` | `code`, `difficulty` |
| `question_topics` | `question_id`, `topic_id` |
| `attempts` | `question_id`, `session_id`, `attempted_at`, `result`, `duration_ms` |

Hepsinde ayrıca `id`, `created_at`, `updated_at`, `deleted_at` gider. Hesap için e-posta adresi Supabase'de tutulur.

**Gitmeyenler:** `image_uri`, fotoğraf dosyaları, `settings` tablosu ve `questions.note` (uygulamada not yazma yeri yok; eklenirse yeniden karar verilir). Gönderilecek alanlar kodda izin listesi olarak yazılır. Sonradan eklenen bir sütun, listeye elle eklenmedikçe gitmez.

**Süren oturum gitmez.** `ended_at` boş olan oturum ve molaları telefonda bekler, yoksa öğrencinin öbür telefonunda da süren bir oturum açılırdı.

Diğer telefonda soru, fotoğrafı olmadan görünür ve "Fotoğraf bu telefonda yok" yazar. "Son silinenler" yalnız fotoğrafın bulunduğu telefonda geri getirme sunar.

## 6. Senkron nasıl çalışır?

**Ne zaman?** Uygulama açılınca, öne gelince, bir kayıt değiştikten kısa süre sonra ve "Şimdi eşitle"ye basınca. Aynı anda tek senkron çalışır. İnternet yoksa sessizce sonraki fırsatı bekler.

**Telefonda** (yeni bir geçişle):
- Altı tabloya `synced_updated_at` sütunu eklenir. `updated_at` ile aynı değilse kayıt gönderilmeyi bekliyor demektir. Mevcut kayıtlarda boş olduğu için ilk girişte hepsi gider.
- Her yazma `updated_at` değerini `max(şimdi, eski değer + 1)` yapar. Böylece telefonun saati geri olsa da yeni değişiklik eskisini geçer. Bu kural tek yerde durur ve bütün yazmalar için test edilir.
- `settings` içinde son alınan sıra numarası ve kayıtların hangi hesaba ait olduğu tutulur.

**Sunucuda** tek tablo: `records (user_id, kind, id, data jsonb, updated_at, deleted_at, seq)`, birincil anahtar `(user_id, kind, id)`. Altı ayrı tablo yerine tek tablo seçildi: güvenlik kuralı tek yerde olur ve uygulamaya alan eklenince sunucu değişmez. Eksisi, alan denetiminin çoğu telefonda yapılır.

**Adımlar**
1. **Gönder:** Bekleyen kayıtlar en çok 200'lük gruplarla `push_records` işlevine gider. Sunucu yalnız `updated_at` değeri elindekinden yeni olanı yazar ve ona yeni bir `seq` verir. Gelecekteki bir `updated_at`, sunucunun saatine çekilir. Yanıtta her kaydın sunucudaki son hâli döner.
2. **İşaretle:** Telefon `synced_updated_at` değerini yazar. Kayıt gönderilirken yeniden değiştiyse bekleyen olarak kalır.
3. **Al:** Son `seq` değerinden sonraki değişiklikler sayfa sayfa indirilir. Hepsi tek bir veritabanı işleminde (transaction) uygulanır, sıra numarası da aynı işlemde yazılır. Yarıda kesilirse hiçbiri uygulanmaz ve baştan denenir.

Ayrıntılar:
- `push_records` her kullanıcı için kilit alır. Yoksa aynı anda gönderen iki telefondan birinin kaydı, diğeri sıra numarasını geçtiği için atlanabilirdi.
- Alırken yabancı anahtar denetimi işlemin sonuna ertelenir, çünkü alt kayıt üst kayıttan önce gelebilir.
- Telefonda bekleyen daha yeni bir değişiklik varsa gelen eski kayıt onu ezmez.
- Sunucu `data` alanını eskisiyle birleştirir. Eski sürüm bir telefon, bilmediği yeni bir alanı silmez.
- Sunucuda bir kaydın bulunmaması silme sayılmaz. Silme yalnız `deleted_at` ile gelir.

## 7. İki telefonda farklı değişiklik olursa

| Durum | Sonuç |
|---|---|
| İki telefonda ayrı oturumlar | İkisi de kalır |
| Aynı soruya iki telefonda deneme | İki deneme de kalır |
| Aynı oturumun sonucu iki yerde düzeltildi | Son düzeltilen geçerli |
| Bir yerde silindi, diğerinde düzeltildi | Son işlem geçerli |
| İki soru aynı numarayı (MAT-000125) aldı | İkisi de kalır, numara yalnız gösterim içindir |
| İki telefonda ayrı "Matematik" dersi | Kendiliğinden birleşir |

**Aynı adlı dersler (Öneri):** Aynı üst ders altında adı aynı olan konulardan önce oluşturulan kalır (eşitse kimliği küçük olan). Diğerinin `merged_into` alanına kalanın kimliği yazılır. Oturum ve sorular değiştirilmez; ekranlar konuyu okurken `merged_into` değerini izler. Böylece sonradan gelen eski bir kayıt da doğru derse sayılır ve iki telefon aynı sonuca varır. Alt konular da aynı kurala uyar.

## 8. Hesap durumları

| Durum | Davranış |
|---|---|
| Kayıtları olan telefonda ilk hesap | Neyin gideceği yazılır, onaydan sonra kayıtlar yüklenir |
| Yeni telefonda giriş | Kayıtlar iner, varsa telefondakilerle birleşir |
| Çıkış | Kayıtlar telefonda kalır, senkron durur |
| Aynı telefonda başka hesap | Kayıtlar karıştırılmaz. Önceki hesapla girmek ya da ayrı bir onayla telefondaki kayıtları ve fotoğrafları silip devam etmek gerekir |
| Hesabı sil | Buluttaki hesap ve kayıtlar silinir, bu telefondaki kayıtlar kalır |

**Hesap silme:** "Hesabı sil" onay ister ve sunucudaki `delete-account` işlevini (Edge Function) çağırır. İşlev, isteği yapanın kimliğini girişinden okur, telefondan gelen bir kimliğe güvenmez. Supabase kullanıcısı silinir, `records` satırları da `ON DELETE CASCADE` ile gider. Bu, "silinen kayıt işaretlenir" kuralının bilinçli istisnasıdır: hesap silmede veri gerçekten yok edilir. Diğer telefon sonraki senkronda çıkış yapmış olur, kendi kayıtları kalır.

Apple ve Google, hesap açılan uygulamada hesabı uygulama içinden silmeyi şart koşuyor. Google ayrıca web üzerinden silme isteği için bir sayfa istiyor. Bu sayfa mağazadan önce hazırlanır.

## 9. Güvenlik

- `records` tablosunda satır güvenliği (RLS) açık olur. Giriş yapan kullanıcı yalnız `user_id` değeri kendisi olan satırları okuyup yazar. `anon` rolünün hiçbir izni olmaz, doğrudan silme izni verilmez.
- İşlevler çağıranın yetkisiyle çalışır (security invoker). İşlevde hata olsa bile RLS başkasının kaydını gizler.
- Kayıt başına boyut ve kullanıcı başına kayıt sayısı sınırlanır. Sınırlar veritabanında uygulanır, çünkü telefon atlatılabilir.
- **Gizli anahtar** (`sb_secret_...`) yalnız sunucu işlevinde durur. Depoya, uygulamaya ve sohbete yazılmaz.

**İlker'in kararı gerekiyor:** Uygulamanın Supabase'i bulması için proje adresi ve **yayımlanabilir anahtar** (`sb_publishable_...`) uygulamanın içinde olmak zorunda. Bu anahtar gizli değildir, Supabase mobil uygulamada kullanılmasını güvenli sayar; veriyi koruyan RLS'tir. Ama `CLAUDE.md` 10. kural "API anahtarı uygulamaya konmaz" diyor. Önerim kuralı şöyle netleştirmek: "Gizli anahtar depoya veya uygulamaya konmaz. Supabase'in yayımlanabilir anahtarı uygulamada bulunabilir, depoya yazılmaz."

## 10. KVKK ve sözleşmeler

Bunlar hukuki sonuç değil, bir yetişkin ve mümkünse hukukçuyla konuşulacak sorulardır. **Tamamlanmadan gerçek kullanıcı kaydı açılmaz.**

- [ ] **Hesabın ve projenin sahibi kim?** Veri sorumlusu bir yetişkin mi olacak? Supabase şartları iş ya da meslek amacıyla kullanım beyanı istiyor.
- [ ] **Yurt dışına aktarım.** Supabase'in veri işleme sözleşmesinde Türkiye bölümü (12.3) var. Türk standart sözleşmesinin imzalık metni destekten istenebiliyor, ama yalnız **planın bunu içeriyorsa**. Ücretsiz planın içerip içermediği sorulmalı. Sözleşme imzadan sonra 5 iş günü içinde Kurum'a bildirilir.
- [ ] **Yaş.** 18 yaş altı için veli izni gerekip gerekmediği. Supabase kendi hizmetini 13 yaş altına yönelik saymıyor, bizim sınırımız da 13+.
- [ ] Aydınlatma metni, saklama süresi, alt işleyenler (Supabase'in alt işleyenleri ve e-posta hizmeti).
- [ ] Hesap silme web sayfası ve iletişim adresi.

## 11. Ücretsiz planın sınırları

- 500 MB veritabanı, ayda 5 GB çıkış trafiği, ayda 50.000 kullanıcı.
- Kaba tahmin: günde 10 kayıt ve kayıt başına 0,5 KB ile bir öğrenci yılda yaklaşık 1,8 MB tutar. 500 MB, yaklaşık 270 öğrencinin bir yılına yeter. Gerçek boyut geliştirmede ölçülür.
- Proje 1 hafta kullanılmazsa durur. Uygulama çalışmaya devam eder, senkron bekler.
- Yedek yok. Sunucudaki veri kaybolursa kayıtlar telefonlarda durur, ama bu tasarım onları kendiliğinden yeniden yüklemez. Gerçek kullanıcıya açılmadan önce ya ücretli plan ya da "hepsini yeniden yükle" yolu seçilir.

## 12. Hatalar

- Senkron hatası uygulamayı durdurmaz ve kayıt ekranlarında uyarı çıkarmaz. "Hesap" ekranında son başarılı eşitleme ve anlaşılır bir neden yazar.
- Art arda hatada denemeler seyrekleşir.
- Sunucunun reddettiği tek bir kayıt diğerlerini durdurmaz. Bekleyen olarak kalır ve "Hesap" ekranındaki sayıda görünür.
- Oturum düşerse kayıtlar kalır, yeniden giriş istenir.
- Hata günlüğüne e-posta, ders adı ya da kayıt içeriği yazılmaz.

## 13. Testler

Birleştirme kuralları telefon ve internet olmadan test edilir: iki ayrı SQLite veritabanı (iki "telefon") ve bellekte sahte bir sunucu.

- 7. ve 8. bölümdeki her satır için bir test.
- İnternet göndermenin ya da almanın ortasında kesilir; tekrar denenince ne kayıp ne çift kayıt olur.
- Kayıt gönderilirken değişir; ikinci değişiklik de ulaşır.
- Telefonun saati 1 yıl ileri ya da geri.
- Gönderilen veride `image_uri`, `note` ya da `settings` bulunmaz.
- Süren oturum gitmez, bitince gider.
- Gerçek Supabase geliştirme projesinde iki uydurma kullanıcı: biri diğerinin kaydını okuyamaz, değiştiremez. Giriş yapmamış istek hiçbir şey göremez.
- Aynı anda gönderen iki telefon hiçbir kaydı atlamaz.

## 14. Yapım sırası

Her adım ayrı onaylanır ve kendi başına çalışır.

1. **Telefon hazırlığı:** yeni geçiş, `updated_at` kuralı, `merged_into` okuması. İnternet yok.
2. **Senkron motoru:** sahte sunucuyla ve testlerle. İnternet yok.
3. **Supabase geliştirme projesi:** tablo, RLS, işlevler. Projeyi hesabın sahibi açar. Yalnız uydurma veri.
4. **Giriş ve Hesap ekranı.** `@supabase/supabase-js` kurulmadan önce Expo Go uyumu denetlenir.
5. **Hesap silme.**
6. **İki telefonla deneme**, uydurma veriyle.
7. KVKK maddeleri tamamlanınca e-posta hizmeti ve gerçek kullanıma açma.

## 15. Yapana bırakılanlar

Dosya ve işlev adları, sayfa boyutu, değişiklikten sonra bekleme süresi, tekrar deneme aralıkları, tam boyut sınırları ve giriş bilgisinin telefonda nerede saklanacağı (Expo'nun Supabase rehberi `expo-sqlite/localStorage` kullanıyor; `expo-secure-store` ile karşılaştırılır).

## Kaynaklar (25 Aralık 2026'da okundu)

- [Fiyatlar](https://supabase.com/pricing), [bölgeler](https://supabase.com/docs/guides/platform/regions), [e-posta gönderimi](https://supabase.com/docs/guides/auth/auth-smtp)
- [Kodla giriş](https://supabase.com/docs/guides/auth/auth-email-passwordless), [satır güvenliği](https://supabase.com/docs/guides/database/postgres/row-level-security), [anahtarlar](https://supabase.com/docs/guides/api/api-keys), [kullanıcı silme](https://supabase.com/docs/guides/auth/managing-user-data)
- [Veri işleme sözleşmesi](https://supabase.com/legal/dpa), [gizlilik](https://supabase.com/privacy), [şartlar](https://supabase.com/terms) (şartların ve sözleşmenin tamamı kelimesi kelimesine okunmadı)
- [Apple hesap silme](https://developer.apple.com/support/offering-account-deletion-in-your-app/), [Google hesap silme](https://support.google.com/googleplay/android-developer/answer/13327111)
- [Expo Supabase rehberi](https://docs.expo.dev/guides/using-supabase), [KVKK standart sözleşmeler](https://www.kvkk.gov.tr/Icerik/7929/Standart-Sozlesmeler)
