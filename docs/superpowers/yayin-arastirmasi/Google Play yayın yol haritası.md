# Barista Rehberi'ni Play'e taşıyan beş haftalık yol

Barista Rehberi bugün Google Play'e çıkmaya teknik olarak hazır sayılır. Expo SDK 58, Play'in 31 Ağustos 2026'dan beri istediği **API 36** hedefini zaten karşılıyor. Uygulama hiç veri toplamadığı için beyan formları da sade. Yayının önündeki asıl engel kod değil, takvim. 13 Kasım 2023'ten sonra açılan kişisel hesaplar, üretime (production) erişim istemeden önce **en az 12 test kullanıcısıyla, kesintisiz 14 günlük bir kapalı test** yapmak zorunda ([Play Console Help 14151465](https://support.google.com/googleplay/android-developer/answer/14151465)). Bu kural ve önündeki kimlik doğrulaması (en fazla ~5 gün) ile arkasındaki erişim incelemesi (Google'a göre "genellikle yedi gün veya daha az") birleşince, hazır bir derlemeden herkese açık mağaza sayfasına kadar gerçekçi süre **4–5 hafta**. Erişim başvurusu bir kez reddedilirse süre 7–8 haftaya çıkıyor. Kod tarafında yayından önce yapılması gereken üç geri dönüşü zor karar var. İlki `android.package`: ilk yüklemeden sonra hiç değişmez. İkincisi imza anahtarının yedeği. Üçüncüsü, OTA güncelleme isteniyorsa `expo-updates`'in ilk üretim derlemesinden önce eklenmesi. Gizlilik politikası, Veri Güvenliği formu ("veri toplanmıyor"), içerik derecelendirmesi ve hedef kitle beyanları kapalı testin 14 günü içinde, boşta beklenen günlerde tamamlanmalı. Google girişi ilk sürüme konmadığı için ilk yayın kolaylaşıyor. Bunun bedeli Aşama 5'te ödenecek: giriş eklendiğinde Veri Güvenliği formu, gizlilik politikası ve uygulama içi ile web üzerinden **hesap silme yolu** aynı güncellemede hazır olmak zorunda.

## Hesap açmak 25 dolar ve beş güne kadar doğrulama demek

Kişisel geliştirici hesabı **bir kerelik 25 ABD doları**. Yıllık ücret yok, başvuran 18 yaşından büyük olmalı ve **ön ödemeli kartlar kabul edilmiyor** ([Play Console Help 6112435](https://support.google.com/googleplay/android-developer/answer/6112435)). Kayıt sırası şöyle: Google hesabıyla giriş, Geliştirici Dağıtım Sözleşmesi'nin kabulü, ödeme, hesap türü olarak "Kişisel" seçimi, ardından kimlik doğrulama. Yasal ad ve adres, kayıtta bağlanan Google Payments profilinden gelir. Google Payments profili doğrulanmamışsa resmi bir kimlik belgesi istenir ve **gönderilen belgelerin ödeme profilindeki bilgilerle birebir eşleşmesi** gerekir ([Play Console Help 10841920](https://support.google.com/googleplay/android-developer/answer/10841920)). Kimlik ya da kart geçersiz sayılırsa kayıt ücreti iade edilmiyor ([6112435](https://support.google.com/googleplay/android-developer/answer/6112435)). Bu yüzden ödeme profilindeki adın kimlikteki adla aynı yazılması, işin en ucuz sigortası. İletişim e-postası ve telefon tek kullanımlık kodla doğrulanır. Google doğrulamanın **5 güne kadar** sürebileceğini söylüyor ([Play Console Help 13628312](https://support.google.com/googleplay/android-developer/answer/13628312)). Yeni kişisel hesaplardan bir de cihaz doğrulaması isteniyor. Bunun için Play Console mobil uygulaması, root'lanmamış ve **en az Android 10** çalıştıran gerçek bir telefona kurulup oturum açılır ve "Verify"a dokunulur. Google bunun bir dakikadan kısa sürdüğünü söylüyor ([Play Console Help 14316361](https://support.google.com/googleplay/android-developer/answer/14316361)). Kullanıcının Expo Go ile test ettiği telefon bu iş için yeterli olmalı.

2025'te duyurulan yeni "Android geliştirici doğrulaması" programı bu hesap için ek bir adım getirmiyor. Program 30 Eylül 2026'da yalnızca Brezilya, Endonezya, Singapur ve Tayland'da zorunlu hale geldi. Küresel yayılım 2027'de ([Help Net Security](https://www.helpnetsecurity.com/2026/06/19/android-developer-verification-rollout-markets/)). Google, Play Console doğrulamasını tamamlayan geliştiricilerin uygun uygulamalarını **otomatik olarak kaydettiğini** söylüyor ([Android Developers Blog, Mart 2026](https://android-developers.googleblog.com/2026/03/android-developer-verification-rolling-out-to-all-developers.html)). D-U-N-S numarası yalnızca kuruluş hesapları için gerekli ([13628312](https://support.google.com/googleplay/android-developer/answer/13628312)).

Ücretsiz, reklamsız ve uygulama içi satın alması olmayan bir uygulama için ödeme alma ya da vergi kurulumu gerekmemesi beklenir. Bu bir çıkarım. Resmi bir sayfada doğrulanmadı ve Türkiye'ye özgü bir gereklilik de araştırılamadı.

## On iki test kullanıcısı ve kesintisiz on dört gün yayının asıl takvimi

Kural 2026'da şöyle: kapalı testte, başvuru anında **en az 12 kişi** katılımcı (opted-in) olmalı ve bu kişiler **önceki 14 gün boyunca kesintisiz** katılımcı kalmış olmalı. Ayrılıp yeniden katılan kişinin günleri ardışık sayılmıyor ([14151465](https://support.google.com/googleplay/android-developer/answer/14151465)). Kural başlangıçta 20 kişiydi. Google destek sayfasını sessizce düzenleyerek sayıyı 12'ye indirdi. Bu değişiklik ilk kez 19 Aralık 2024'te haber oldu ([Android Authority](https://www.androidauthority.com/google-play-app-testing-requirement-3510580/)). İnternette hâlâ "20 test kullanıcısı" diyen rehberler var ve bunlar eskimiş durumda.

Kapalı test kanalına katılım bir e-posta listesiyle ya da bir Google Grubu ile yönetilir. Google Gruplarında üye sınırı yok. Katılım bağlantısı, test ilk kez yayımlandıktan sonra ancak "birkaç saat" içinde görünür hale geliyor ([Play Console Help 3131213](https://support.google.com/googleplay/android-developer/answer/3131213)). İç test (internal testing) kanalı en fazla 100 kişi alır ve dakikalar içinde dağıtılır. Bu kanal tam politika incelemesinden geçmeyebilir ama 12/14 kuralını **karşılamaz**. Kuralı karşılayan kanal kapalı test.

14 gün dolunca üretim erişimi için üç bölümlü bir form doldurulur ([14151465](https://support.google.com/googleplay/android-developer/answer/14151465)). Birinci bölüm kapalı testi soruyor: test kullanıcılarını bulmak ne kadar zordu, tüm özellikleri kullandılar mı, geri bildirim nasıl toplandı. İkinci bölüm uygulamayı soruyor: hedef kitle, değer önerisi ve ilk yıl için tahmini yükleme aralığı. Üçüncü bölüm hazırlığı soruyor: testten sonra ne değişti ve uygulamanın hazır olduğuna nasıl karar verildi. Google resmi olarak yalnızca iki ret nedeni sayıyor: 12'nin altına düşen katılımcı sayısı ve "yetersiz test kullanıcısı etkileşimi" ([14151465](https://support.google.com/googleplay/android-developer/answer/14151465)). Etkileşim için açıklanmış bir eşik yok.

Bu noktadan sonrası anekdot ve satıcı iddiası. Bunlar ayrı tutulmalı. Test hizmeti satan firmalar başka ret nedenleri de sayıyor ([dev.to/verifiedtesters](https://dev.to/verifiedtesters/after-the-14-days-what-happens-in-google-plays-production-access-review-12o2); [testerscommunity.com](https://www.testerscommunity.com/blog/google-play-production-access-rejected)):

- yükleyip hiç açmayan test kullanıcıları,
- 14 gün boyunca hiç güncellenmeyen bir sürüm,
- formdaki genel geçer, boş cevaplar.

Bir satıcı 80'den fazla test kullanıcısı olan uygulamaların da reddedildiğini yazıyor. Kişi sayısı tek başına yetmiyor ([dev.to/vmzavas](https://dev.to/vmzavas/google-play-production-access-rejected-why-fixes-3l5h)). MIT App Inventor forumunda ücretli test hizmetiyle üretime geçen geliştiriciler var ([MIT App Inventor forumu](https://community.appinventor.mit.edu/t/googles-20-testers-requirement-now-only-12-14-testers-jun-2025/100767?page=4)). Öte yandan böyle bir hizmeti kullandıktan sonra hesabının "yüksek riskli davranış" gerekçesiyle kapatıldığını anlatan, nedeni kanıtlanmamış bir anlatım da var ([BlackHatWorld](https://www.blackhatworld.com/seo/google-play-terminated-account-after-using-app-testing-service.1678849/)). Ücretli hizmetleri yasaklayan bir Google metni bulunamadı, ama güvence veren bir metin de yok.

Bu uygulama için en güvenli yol, 12 değil **15–20 gerçek kişi** bulmak. Aile, arkadaşlar ve kahveyle ilgilenen tanıdıklar bu iş için uygun. Test kullanıcılarına somut görevler verilmeli: bir tarif aç, Adım Modu'nu kullan, "Yaptım!" de, Mutfağım ve alışveriş listesini dene. Geri bildirim tek bir kanaldan (bir form ya da bir mesaj grubu) toplanmalı. Test süresince geri bildirime dayanan **en az bir güncellenmiş derleme** yayımlanmalı. Böylece formdaki "ne değişti" sorusunun somut bir cevabı olur.

Belirsiz kalan bir nokta: başvuru reddedilirse 14 günün tamamen sıfırlanıp sıfırlanmadığı. Google yalnızca test etmeye "devam etmeniz gerekebilir" diyor. Satıcılar bu konuda birbiriyle çelişiyor.

## Kod tarafında üç geri dönüşsüz karar ve EAS ile derleme

Projede bugün `eas.json` yok. `app.json`'da da `android.package` ve `versionCode` yok. Bu iş geliştiriciye, yani Claude'a düşüyor. **`android.package` uygulamanın kalıcı kimliği**: "Uygulamayı yayımladıktan sonra uygulama kimliğini asla değiştirmemelisiniz. Değiştirirseniz Google Play yüklemeyi tamamen farklı bir uygulama olarak görür" ([Android: configure app module](https://developer.android.com/build/configure-app-module)). Kimlik en az iki parçadan oluşmalı, her parça bir harfle başlamalı ve **tire içermemeli**. `com.<sahip>.baristarehberi` bu kurallara uyar, `barista-rehberi` uymaz.

`eas build:configure` komutu profilleri oluşturur. `production` profili varsayılan olarak AAB üretir. Play'e AAB yüklenir. APK, `preview` profiliyle telefona doğrudan kurmak içindir ([eas.json reference](https://docs.expo.dev/build/eas-json/); [Internal distribution](https://docs.expo.dev/build/internal-distribution/)). Sürüm numaraları için `"appVersionSource": "remote"` ve `autoIncrement` öneriliyor. EAS CLI 12'den beri tavsiye edilen yöntem bu ([App versions](https://docs.expo.dev/build-reference/app-versions/)). Bu düzende `versionCode`'u EAS yönetir ve aynı numarayla yükleme reddi yaşanmaz. Kullanıcıya görünen `version` (`versionName`) ise elle artırılır.

Yerel derleme (`eas build --local`) **Windows'ta desteklenmiyor** ([Local builds](https://docs.expo.dev/build-reference/local-builds/)). Bu durumda bulut derlemesi tek pratik yol. Ücretsiz planın sınırları şunlar: **15 Android derlemesi**, düşük öncelikli kuyruk (yoğun saatlerde 90 dakikayı aşabilir) ve 45 dakikalık derleme zaman aşımı ([expo.dev/pricing](https://expo.dev/pricing)). 15 hakkın aylık yenilenip yenilenmediği 2026 sayfasında açıkça yazmıyor.

İmza tarafında EAS, ilk derlemede bir keystore üretip sunucuda saklar. Bu keystore **yükleme anahtarı** (upload key) olur. Asıl uygulama imza anahtarını Play App Signing ile Google tutar ([Expo app credentials](https://docs.expo.dev/app-signing/app-credentials/)). `eas credentials` ile `credentials.json` ve keystore indirilip git dışında, çevrimdışı bir yerde yedeklenmeli. Yükleme anahtarı kaybolursa Google'ın sıfırlama formu kullanılabilir. Yeni anahtar **72 saat sonra** geçerli olur. Bu, kayıp keystore'un uygulamayı öldürdüğü eski modelden çok daha bağışlayıcı. Aşama 5 için önemli bir ayrıntı: Google girişinin OAuth istemcisi, Play'den kurulan derlemeler için Play Console'daki **uygulama imza anahtarının** SHA-1 değerini ister. Önizleme APK'ları için ise EAS'teki yükleme anahtarının SHA-1 değeri gerekir.

`eas submit` için bir Google Cloud servis hesabı JSON anahtarı gerekli. Expo'nun güncel Android sayfası (Kasım 2026) `eas submit`'in **ilk gönderimi de yapabildiğini** ve ilk sürümü iç test kanalında oluşturduğunu söylüyor ([Expo submit Android](https://docs.expo.dev/submit/android/)). Ancak bazı Expo sayfaları hâlâ ilk yüklemenin Play'in API sınırlaması nedeniyle elle yapılması gerektiğini yazıyor ([Expo: submit to app stores](https://docs.expo.dev/deploy/submit-to-app-stores/)). Kendi resmi belgeleri bu konuda çelişiyor. En sağlam yol, ilk AAB'yi Play Console'a elle yüklemek ve sonraki sürümlerde `eas submit` kullanmak. Her iki durumda da uygulama kaydı aynı paket adıyla önce Play Console'da oluşturulmalı.

Hedef API konusu çözülmüş durumda. Expo SDK 58 tablosu targetSdk **36**, compileSdk 37 ve en düşük sürüm olarak Android 7 gösteriyor ([Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/)). Play'in 2026 kuralı da API 36 ([Android target SDK](https://developer.android.com/google/play/requirements/target-sdk)).

İki teknik risk Expo Go'da görünmez. Birincisi R8 küçültmesi. SDK 58'de R8 yayın derlemelerinde varsayılan olarak açık ([SDK 58 changelog](https://expo.dev/changelog/sdk-58)). Expo Go R8'i hiç çalıştırmadığı için Skia, Reanimated ve pager-view ilk kez yayın derlemesinde küçültmeyle karşılaşacak. İkincisi 16 KB bellek sayfası uyumu. Uyumsuz güncellemeler **1 Şubat 2027'den** itibaren engelleniyor ([Android 16 KB page sizes](https://developer.android.com/guide/practices/page-sizes)). SDK 58'in uyumlu olduğunu açıkça doğrulayan bir Expo metni bulunamadı. Bu yüzden ilk yüklemeden sonra Play Console'daki App bundle explorer'da uyarı olup olmadığına bakılmalı.

Önizleme APK'sı bir yayın derlemesi olduğu için bu iki risk de kapalı testten önce telefonda görülebilir. Telefonda ayrıca şunlar denetlenmeli:

- gerçek ikon ve açılış ekranı,
- boş başlayan kv-store (Expo Go'daki kayıtlar taşınmaz, çünkü paket farklı),
- fontlar ve animasyonlar.

OTA (Expo Update) kullanılacaksa önemli bir kısıt var. JS, metin, çeviri ve görsel düzeltmeleri gönderebilir, ama **yalnızca `expo-updates` içeren derlemelere** ([EAS Update intro](https://docs.expo.dev/eas-update/introduction/)). Proje bugün bu paketi içermiyor. İlk üretim derlemesinden önce eklenmezse ilk OTA ancak bir mağaza güncellemesinden sonra mümkün olur. Play'in kendi kendini güncelleme yasağı, sanal makine ya da yorumlayıcıda çalışan kodu kapsam dışında tutuyor ([Play: Device and Network Abuse](https://support.google.com/googleplay/android-developer/answer/9888379?hl=en)). React Native ve Expo'yu adıyla uyumlu sayan bir Google metni ise yok. Davranışı değiştiren yeni özellikler Play incelemesinden geçmeli.

İzinler de temizlenmeli. Expo şablonu kullanılmayan `READ_EXTERNAL_STORAGE` ve `WRITE_EXTERNAL_STORAGE` izinlerini ekliyor. Kütüphaneler de `SYSTEM_ALERT_WINDOW` gibi izinler getiriyor. Paket düzeyindeki izinleri kaldırmanın tek yolu `android.blockedPermissions` ([Expo: Permissions](https://docs.expo.dev/guides/permissions/)). Bunları engellemek, inceleme sırasında gereksiz soruların önüne geçer. Kurulu kütüphanelerin hiçbiri `AD_ID` izni bildirmiyor.

## Mağaza sayfası ve beyanlar: "veri toplamıyorum" demek de bir beyan

Mağaza metinlerinin sınırları şöyle: uygulama adı **30**, kısa açıklama **80**, tam açıklama **4.000** karakter. İletişim e-postası zorunlu ([Play Console Help 9859152](https://support.google.com/googleplay/android-developer/answer/9859152)). Görsellerin özellikleri ([Add preview assets](https://support.google.com/googleplay/android-developer/answer/9866151)):

| Görsel | Özellik |
|---|---|
| İkon | 512×512, 32-bit PNG (alfa kanallı), en fazla 1 MB |
| Öne çıkan görsel | 1024×500, JPEG ya da alfa kanalsız 24-bit PNG |
| Ekran görüntüleri | En az 2 (önerilen en az 4), kenarlar 320–3840 px, uzun kenar kısa kenarın en fazla 2 katı |

Bu son kural pratikte bir tuzak: modern telefonların 1080×2400 (2,22:1) ekran görüntüleri sınırı aşıyor, kırpılmaları gerekiyor. Metadata politikası başlıkta, ikonda ve geliştirici adında emojiyi, "en iyi" ve "#1" gibi sıralama iddialarını, fiyat ve promosyon ifadelerini ve imzasız kullanıcı yorumlarını yasaklıyor ([Play Policy: Metadata](https://support.google.com/googleplay/android-developer/answer/9898842)). "Barista Rehberi" (15 karakter) kurallara uyar. "En İyi Kahve Tarifleri" gibi bir ek uymaz. "Ücretsiz" kelimesini başlıktan ve ikondan uzak tutmak da en güvenlisi.

İki dilli sayfa için varsayılan dil tr-TR seçilir. en-US, "Manage translations" üzerinden eklenir. Çevirisi yapılan dil için yerelleştirilmiş görsel yüklenmezse varsayılan dilin görselleri gösterilir ([Translate and localize](https://support.google.com/googleplay/android-developer/answer/9844778)). Uygulamanın arayüzü cihaz diline göre değiştiği için TR ve EN için **ayrı ekran görüntüsü setleri** çekilmeli. Mağaza ekran görüntüleri yapay zekâ çizimi değil, uygulamanın gerçek ekranları olmalı. Satıcı kaynaklarına göre uygulamada olmayan bir arayüzü gösteren görsel, Aldatıcı Davranış politikası kapsamında ret nedeni olabiliyor ([screenshot-generator blog](https://screenshot-generator-kyq.pages.dev/blog/are-ai-generated-app-store-screenshots-allowed-2026)). Tariflerdeki Gemini fotoğrafları bir sorun oluşturmuyor. Play'in Yapay Zekâ İçerik politikası yalnızca yapay zekâyla içerik **üreten** uygulamaları kapsıyor ([Play Console Help 14094294](https://support.google.com/googleplay/android-developer/answer/14094294)).

Gizlilik politikası, hiç veri toplamayan uygulamalar için de zorunlu. Politika hem mağaza sayfasından hem **uygulamanın içinden** bağlantıyla erişilebilir olmalı. Sayfa herkese açık, HTTPS, coğrafi engelsiz ve düzenlenemeyen bir web sayfası olmalı. **PDF kabul edilmiyor** ([Play Console Help 9859455](https://support.google.com/googleplay/android-developer/answer/9859455); [Play Policy: User Data](https://support.google.com/googleplay/android-developer/answer/10144311)). Politika şunları içermeli: geliştirici bilgisi, iletişim adresi, işlenen veri türleri, güvenlik, saklama ve silme. GitHub Pages ve Google Sites bu şartların hepsini karşılıyor ve yayındaki birçok uygulama bunları kullanıyor. Ancak Google'ın bu iki servisi adıyla onaylayan bir metni yok.

Veri Güvenliği formunda "toplama", verinin cihazdan dışarı gönderilmesi demek. Yalnızca cihazda işlenen verinin beyan edilmesi gerekmiyor ([Data safety help](https://support.google.com/googleplay/android-developer/answer/10787469)). Bu yüzden Mutfağım, alışveriş listesi ve tamamlama kayıtları kv-store'da kaldığı sürece doğru cevap "**Hayır, veri toplanmıyor veya paylaşılmıyor**". Form yine de doldurulmalı ve bir gizlilik politikası bağlantısı verilmeli.

İçerik derecelendirmesi IARC anketiyle ücretsiz yapılıyor. Derecelendirilmemiş uygulamalar kaldırılabiliyor ([Content ratings](https://support.google.com/googleplay/android-developer/answer/9859655)). Şiddet, cinsellik, kumar ve kullanıcı etkileşimi sorularının hepsi "Hayır" cevaplanınca sonucun Everyone / PEGI 3 olması bekleniyor. Bu bir çıkarım. Tariflerden biri alkol içeriyorsa (örneğin Irish coffee), "alkol referansı" sorusunun cevabı değişir. Bu yüzden 29 tarif kontrol edilmeli.

Hedef kitlede 13 yaş altından herhangi bir grubun seçilmesi uygulamayı Aileler (Families) politikasının kapsamına sokar. Çocuksu görseller de ret nedeni olabilir ([Target audience and content](https://support.google.com/googleplay/android-developer/answer/9867159)). Bu uygulama için uygun seçim **13–15, 16–17 ve 18+**.

Kalan beyanların cevapları şöyle olmalı:

| Beyan | Cevap |
|---|---|
| Reklam | Hayır |
| Uygulama erişimi | Tüm işlevler giriş gerektirmeden kullanılabilir |
| Reklam kimliği | Hayır |
| Devlet uygulaması | Hayır |
| Finansal özellikler | Yok |
| Haber uygulaması | Hayır |
| Sağlık | "My app doesn't provide any health features" |

Sağlık beyanı, test kanallarındakiler dahil **tüm uygulamalar** için zorunlu ([Health apps declaration](https://support.google.com/googleplay/android-developer/answer/14738291)).

## İnceleme, ilk yayın ve sonrası: ilk sürüm kademeli yayınlanamaz

Google, bazı hesaplar için incelemenin "**yedi güne kadar, istisnai durumlarda daha uzun**" sürebileceğini söylüyor. Değişiklikler incelemeye kendiliğinden gitmez. Yayın özeti (Publishing overview) sayfasından elle gönderilmeleri gerekir ([Play Console Help 9859751](https://support.google.com/googleplay/android-developer/answer/9859751)). İlk sürüm ile güncellemeler için resmi ortalama inceleme süreleri yok. Üretim erişiminin iki günde ya da 36 saatte verildiğini anlatan geliştiriciler var, ama bunlar tek tek anlatımlar.

Basit bir içerik uygulamasının gerçekçi ret riskleri şunlar ([14151465](https://support.google.com/googleplay/android-developer/answer/14151465); [Android Developers Blog, 2020](https://android-developers.googleblog.com/2020/10/developer-tips-and-guides-common-policy.html)):

- metadata ihlalleri,
- "sınırlı işlevsellik / spam" (uygulama bir yer imiyle değiştirilebilir mi?),
- çöken ya da eksik ekranlar,
- gizlilik politikası ile Veri Güvenliği formu arasındaki uyumsuzluk,
- marka adları ve logolar.

Çevrimdışı Adım Modu, zamanlayıcılar, XP ve seviyeler ile Mutfağım, uygulamayı "yer imi" testinden rahatça geçirir. Mağaza açıklaması ve ekran görüntüleri de tarif metnini değil, bu yerel özellikleri öne çıkarmalı. Ret gelirse sorun düzeltilip değişiklikler yeniden gönderilebilir. Bir yaptırıma itiraz Politika durumu sayfasından yapılır ([9859455](https://support.google.com/googleplay/android-developer/answer/9859455)).

Kaynaklar arasında bir çelişki var. Bir anekdot kaynağı ilk sürümün de yüzdelik dilimlerle yayınlanabileceğini söylüyor. Google'ın kendi sayfası ise açık: "Kademeli yayın yalnızca uygulama güncellemeleri için kullanılabilir, uygulama ilk kez yayımlanırken kullanılamaz" ([Staged rollouts 6346149](https://support.google.com/googleplay/android-developer/answer/6346149)). Yani ilk sürüm herkese birden çıkar.

Güncellemelerde yüzde kendiliğinden artmaz, elle yükseltilir. Yayın durdurulabilir. Durdurulduğunda sürümü almış kullanıcılar onu korur. Hatalı bir sürüm, yeni bir sürümle düzeltilir. **Yönetilen yayın** (managed publishing) açılırsa onaylanan değişiklik, geliştiricinin seçtiği anda yayına girer. Bu, ilk lansmanın zamanını kontrol etmenin en temiz yolu.

AAB yüklendiğinde, kapasite elverdiği ölçüde otomatik bir **ön lansman raporu** (pre-launch report) üretilir. Rapor Firebase Test Lab Robo ile gerçek cihazlarda hazırlanır ve genellikle bir saat içinde gelir. Buradaki çökmeler istatistiklere sayılmaz ([pre-launch report](https://support.google.com/googleplay/android-developer/answer/9842757?hl=en)). Robo, Skia ile çizilen tuvali yalnızca piksel olarak görür. Bu yüzden asıl fayda, normal RN görünümlerindeki erişilebilirlik uyarılarında.

İlk sürümde Crashlytics yok. Bu durumda tek çökme kaynağı Play Console'daki **Android vitals**: Quality > Android vitals > Crashes and ANRs ([Play Console Help 7383463](https://support.google.com/googleplay/android-developer/answer/7383463)). Vitals, süreci çökertmeyen JS hatalarını göremez. Kullanıcı yorumları bu açığı kapatan ikinci kaynak. "Kötü davranış" eşikleri resmi kaynaktan doğrulanamadı. Bir üçüncü taraf kaynağın verdiği %0,47'lik ANR eşiği Console'da kontrol edilmeli.

## Kim, ne zaman, ne yapacak: adım adım yol haritası

Aşağıdaki tablo, bugünden (13 Kasım 2026) başlayıp her şeyin ilk denemede geçtiği iyimser ama gerçekçi bir takvim kuruyor. "Kullanıcı" Play Console, kimlik, test kullanıcıları ve görseller gibi insan gerektiren işleri yapar. "Claude" kod, yapılandırma, metin taslakları ve derlemeleri hazırlar.

| # | Zaman | Kim | Adım | Bitti sayılma ölçütü |
|---|---|---|---|---|
| 1 | Gün 0 | Kullanıcı | Play Console'da kişisel hesap aç, 25 $ öde (ön ödemeli kart olmaz), ödeme profilindeki adın kimlikle aynı olduğunu kontrol et | Hesap oluşturuldu |
| 2 | Gün 0–5 | Kullanıcı | Kimlik, e-posta ve telefon doğrulaması; Play Console mobil uygulamasıyla cihaz doğrulaması | "Doğrulandı" durumu |
| 3 | Gün 0–3 (2 ile paralel) | Kullanıcı + Claude | Paket adına karar ver (`com.<sahip>.baristarehberi`) | Kalıcı ad yazıya geçirildi |
| 4 | Gün 0–5 | Claude | `app.json`: `android.package`, `blockedPermissions`; `eas.json` (remote sürüm, `autoIncrement`, `preview` APK); karar verilirse `expo-updates`; ayarlarda gizlilik politikası bağlantısı (TR/EN dizeleri); typecheck ve testler | `tsc` ve `npm test` geçiyor |
| 5 | Gün 0–5 | Claude → Kullanıcı | Gizlilik politikası TR+EN (GitHub Pages); kullanıcı yayımlar | HTTPS URL açılıyor |
| 6 | Gün 3–6 | Claude + Kullanıcı | `eas login`, preview APK derlemesi; kullanıcı telefonda R8, ikon, açılış ekranı, font ve animasyonları dener | Telefonda çökme yok |
| 7 | Gün 5–7 | Claude + Kullanıcı | Production AAB; `eas credentials` yedeği; Play'de uygulama kaydı; ilk AAB'yi elle iç teste yükle; ön lansman raporunu ve 16 KB uyarılarını oku | Rapor temiz |
| 8 | Gün 5–8 | Kullanıcı (+ Claude metinleri) | Kapalı test kanalı ve Google Grubu; 15–20 kişiyi davet et; yönergeleri ve geri bildirim formunu gönder | ≥12 kişi katılımcı |
| 9 | Gün 8–22 | Kullanıcı | 14 günlük kapalı test; katılımcı sayısını her gün izle | 14 gün kesintisiz ≥12 kişi |
| 10 | Gün 8–22 (paralel) | Claude + Kullanıcı | Mağaza girdisi TR/EN (ad, kısa ve tam açıklama), 512 ikon, 1024×500 görsel, iki dilde 4–8 ekran görüntüsü (≤2:1); Veri Güvenliği "Hayır"; IARC; hedef kitle 13+; diğer beyanlar | Uygulama içeriği bölümünde eksik yok |
| 11 | Gün ~14 | Claude + Kullanıcı | Geri bildirime göre güncellenmiş derleme kapalı teste gönderilir | Yeni versionCode yayında |
| 12 | Gün 22–23 | Kullanıcı (+ Claude taslağı) | Üretim erişimi formu, somut cevaplarla | Başvuru gönderildi |
| 13 | Gün 23–30 | Google | Erişim incelemesi ("genellikle ≤7 gün") | Erişim verildi |
| 14 | Gün 30–35 | Kullanıcı | Sürümü üretime terfi ettir; yönetilen yayın açık; inceleme sonrası yayımla (%100) | Mağazada herkese açık |
| 15 | Yayından sonra | Kullanıcı + Claude | Vitals ve yorum takibi; güncellemelerde %20 → %50 → %100 kademeli yayın | Çökme oranı normal |

Bu takvim **yaklaşık beş hafta** ediyor. Yani herkese açık yayın en erken Aralık 2026'nın ortası ile sonu arasında. En kritik bağımlılık 8. adım: 14 günlük sayaç, ancak 12. kişi katıldığı gün başlıyor. Bu yüzden test kullanıcısı bulma işi hesap doğrulaması beklenirken, bugünden başlatılmalı. Erişim başvurusu bir kez reddedilirse 9–13. adımlar tekrarlanır ve yayın Ocak 2027'ye kayar.

## Girişsiz başlamak ilk sürümü sadeleştirir, borcu Aşama 5'e erteler

İlk sürümün hesapsız çıkması üç beyanı kolaylaştırıyor:

- Veri Güvenliği formunda "veri toplanmıyor" denebilir.
- Uygulama erişimi beyanında inceleme ekibine giriş bilgisi verilmesi gerekmez.
- Hesap silme şartı devreye girmez.

Google girişi geldiğinde bunların hepsi aynı güncellemede değişmeli. Hesap silme politikası, uygulama içinden hesap oluşturulabiliyorsa geçerli. Bazı özellikler hesapsız çalışsa bile durum değişmiyor. Politikanın istedikleri şunlar: belirgin bir **uygulama içi silme yolu** ve uygulama adını anan, **Play Console'a girilen bir web silme bağlantısı** ([Account deletion requirements](https://support.google.com/googleplay/android-developer/answer/13327111)). Silme, ilişkili verilerin de silinmesi demek. Hesabı dondurmak yeterli sayılmıyor ([Play Policy: User Data](https://support.google.com/googleplay/android-developer/answer/10144311)). Veri silme soruları cevapsız bırakılan gönderimler reddediliyor.

Veri Güvenliği formu da yeniden yazılacak. Firebase gibi SDK'ların gönderdiği veriler de uygulamanın topladığı veri sayılıyor ve çökme kayıtları ayrıca beyan edilen bir veri türü ([Data safety help](https://support.google.com/googleplay/android-developer/answer/10787469)). Aşama 5'te forma girecek muhtemel kalemler:

- ad, e-posta ve kullanıcı kimliği,
- buluta eşitlenen Mutfağım ve tamamlama kayıtları,
- Crashlytics'in çökme ve tanılama verileri.

Gizlilik politikası da güncellenmeli: Google girişi, verinin saklandığı yer, saklama süresi ve silme adımları. Politika ile form arasındaki uyumsuzluk ret nedeni. Bu yüzden ikisi aynı sürümde güncellenmeli.

Bu konudaki kesin bilgiler şunlar: Play App Signing ile Google'ın tuttuğu imza anahtarının SHA-1'i OAuth istemcisine kaydedilmeli. Aşama 5'in gerektirdiği development build, kurulu üretim sürümüyle aynı paket adını paylaşmamalı. Kesin olmayan kısım daha fazla. Aşama 5'in eklentileri (Firebase, Credential Manager, Crashlytics) yeni yerel kod getirdiği için bu güncelleme **OTA ile gönderilemez**. Yeni bir AAB ve yeni bir inceleme gerektirir ([EAS Update intro](https://docs.expo.dev/eas-update/introduction/)). Ancak bu güncelleme 12/14 kuralına tabi değil. O kural yalnızca ilk üretim erişimi için geçerli.

## Sonuç

Bu yayında zaman, kodla değil insanlarla kaybediliyor. Uygulamanın teknik hazırlığı birkaç günlük iş: paket adı, eas.json, izinler ve bir önizleme derlemesi. Buna karşın 12 gerçek kişiyi 14 gün boyunca katılımcı ve ilgili tutmak, takvimin yarısından fazlasını belirliyor ve Google'ın eşiğini açıklamadığı tek ret nedeni de burada. Bu yüzden en yüksek getirili adım, hesap doğrulaması beklenirken test kullanıcısı listesini kurmak. Test sırasında geri bildirime dayalı bir güncelleme göndermek de hem gerçek hataları yakalar hem de başvuru formuna somut malzeme sağlar.

Kesin olmayan konular şunlar:

- `eas submit`'in ilk yüklemeyi yapıp yapamadığı (Expo'nun sayfaları çelişiyor),
- reddin 14 günü sıfırlayıp sıfırlamadığı,
- SDK 58 derlemelerinin 16 KB uyumu,
- Türk kimlik kartının ve Türkiye'ye özgü ödeme profili şartlarının durumu,
- ilk üretim incelemesinin gerçek süresi.

Bunların hiçbiri belgeden çözülemiyor, ancak sırası gelince Play Console'da görülerek netleşecek. Yol haritası bu yüzden her belirsiz noktaya bir B planı koyuyor: elle yükleme, fazladan test kullanıcısı, R8'i kapatma seçeneği. Takvime güvenlik payı da eklenmeli. Mağaza tarihi kimseye söz verilmeden önce, üretim erişiminin verilmesi beklenmeli.
