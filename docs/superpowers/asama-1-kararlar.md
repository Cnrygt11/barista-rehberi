# Aşama 1 — Kararlar ve ertelenen işler

SDD defterinden (`.superpowers/sdd/asama-1-iskelet/progress.md`) aktarıldı; çalışma alanı silindiği için kalıcı kayıt budur. Aşama 1 `main`'e birleştirildi (65f5f58..04e6f70).

## Kontrolcü kararları (Ruling)

- Ruling 1: validateCatalog ayrıca photo'nun number olduğunu kontrol eder ('recipe <id>: missing photo') ve bir test eklenir — spec §11.1 açıkça istiyor — yanlışsa maliyeti: bir kontrol + bir test fazlası.
- Ruling 2: Detay "Geri dön" = router.canGoBack() ? router.back() : router.replace("/") — derin linkle açılınca geçmiş yok, test "/" bekliyor — yanlışsa: tek satır.
- Ruling 3: Task 7'de tsc + npm test VM'de koşulur; expo start/QR adımı kullanıcıya bırakılır (not: kullanıcı npm install + npx expo start'ı Windows'ta çalıştırır) — yanlışsa: kullanıcı sunucuyu kendisi başlatır, zaten öyle planlanmış.
- Ruling 4: Worktree yerine yeni dal (asama-1-iskelet) — repo yeni oluşturuldu, VM mount'unda worktree ek karmaşıklık — yanlışsa: dal zaten izole.
- Ruling 5: Rotalar planın dediği gibi kökte `app/` altında; create-expo-app (SDK 58) şablonunun `src/app/` düzeni ve reset-project'in oluşturduğu `src/app/` kaldırılır, `src/` yalnızca uygulama kodu (ui, strings, content…) için — plan ve testler (`renderRouter("./app")`) `app/` yolunu kullanıyor; Expo Router `src/app` yoksa kökteki `app/`'i alır — yanlışsa: klasörü taşımak + test yolunu değiştirmek.
- Ruling 6: ⚠️ Expo Go uyumluluğu (@expo/ui, expo-glass-effect, expo-symbols, react-native-worklets package.json'da) — bunlar SDK 58 default şablonunun Expo Go için gönderdiği bağımlılıklar, hiçbiri import edilmiyor; Task 7'de telefonda doğrulanır — yanlışsa: kullanılmayanları kaldırmak.
- Ruling 7: ⚠️ testler/tsc $HOME/build kopyasında koşuldu — rapordaki RED/GREEN kanıtı kabul; Task 7 aynı komutları yeniden koşar — yanlışsa: Task 7'de yakalanır.
- Ruling 8: Jest'te jest-expo require("*.png") -> {testUri} döndürüyor; seçenek A: Jest ayarında yalnız png için moduleNameMapper -> number döndüren stub; validate.ts ve tarif verisi değişmez — gerçek Metro number döndürür, Ruling 1 sözleşmesi ve Task 2 testi korunur — yanlışsa: stub'ı kaldırıp doğrulayıcıyı gevşetmek (2 dosya).
- Ruling 9: Testte renderRouter({ appDir: "./app", overrides: { "kahve/[id]/index": geçici boş bileşen } }) ile yalnız eksik rota taklit edilir, gerçek Keşfet ekranı ve diğer rotalar gerçek kalır; Task 6 Detay ekranını yazınca bu override'ı kaldırır — test.todo Review Focus'taki gezinmeyi doğrulamadan bırakırdı, Task 6'ya ertelemek görev sınırını bozardı — yanlışsa: Task 6'da tek satır kaldırılır.
- Ruling 10: package-lock.json'daki commit'lenmemiş değişiklik (optional platform paketlerinden "dev": true silinmesi, 34 satır) npm meta verisi; commit'e alınmaz, git checkout ile geri alınır — yanlışsa: kullanıcının Windows'ta npm install'ı aynısını yeniden üretir, zararsız.
- Ruling 11: Porsiyon satırı RequirementList yerine ekranda — RequirementList yalnız method alıyor, servingMl tarifte; çıktı brief'teki biçimle aynı — yanlışsa: prop eklemek.
- Ruling 12: Geçerli Detay'da ekran üstü geri butonu Aşama 1'de eklenmez — brief istemiyor, uygulama yalnız Android ve sistem geri tuşu/hareketi çalışıyor — yanlışsa: Aşama 2 veya final düzeltmede başlık/geri butonu.
- Ruling 7 (düzeltme): Task 7 test koşusu önbellek doluyken yapılmıştı; soğuk koşu final fix'te --no-cache ile doğrulanacak.
- Ruling 13: Final fix tek dispatch: I1–I4 + M1 + M3 (AGENTS.md'de lint satırı "typecheck ve testler" olarak düzeltilir; eslint kurulumu repoyu değiştiren ayrı bir karar, Aşama 7'ye) — yanlışsa: lint ayrı commit'le kurulur.
- Ruling 14: M2 LICENSE kullanıcıya sorulacak (lisans kararı kullanıcının); dosya şimdilik dokunulmadan kalır, merge'i engellemez.
- Ruling 12 iptal (kullanıcı kararı): Detay ekranına ekran üstü geri butonu eklenir — final fix sonrası ayrı commit (Task 7 Step 5).
- Ruling 15: Tasarım geliştirmesi kapsamlı ve yön belirsiz → Aşama 1'e sıkıştırılmaz; Aşama 1b'den sonra, Aşama 2'den önce brainstorming (kullanıcıyla yön) + writing-plans ile ayrı bir "tasarım geçişi" planı — 1b ekran metinlerini değiştirirken stilleri bozmaz, tasarım geçişi iki dilli metinlerle yapılır (taşma kontrolü dahil) — yanlışsa: sıralama değişir, iş kaybı yok.
- Ruling 14 güncellendi (kullanıcı kararı 21:26): LICENSE silinecek — geri butonu göreviyle aynı dispatch, ayrı commit; package.json "license" alanı ve README atıfları da kontrol edilecek.
- Final: parked — I2 adaptive icon backgroundImage (android-icon-background.png #E6F4FE) backgroundColor'ı geçersiz kılıyor + splash-icon beyaz glif krem zeminde kayboluyor — Ruling 16: Aşama 7 marka görselleriyle (ikon, splash glifi, adaptive foreground/background) birlikte düzeltilir; yalnız derlenmiş APK'da görünür, Expo Go kendi açılış ekranını ve ikonunu kullanır; spec §14 görselleri Aşama 7'ye veriyor — yanlışsa: Aşama 7'den önce APK alınırsa krem boş splash ve mavi ikon görünür.
- Final: M3 kalan (AGENTS.md:18 "npx expo lint" satırı ve package.json lint script'i) — Ruling 17: geri butonu görevine eklendi (satır kaldırılır; package.json lint script'i Aşama 7'deki eslint kararına kadar kalır) — yanlışsa: tek satır.

## Aşama sonu triyajı (final reviewer)

- Deferred triage (final reviewer): merge öncesi = T1 splash/ikon renkleri, userInterfaceStyle, _layout color param, T3 tabs timeout, T5 zorluk kontrastı; ertelenen = web/ios → Aşama 7, kullanılmayan bağımlılıklar → Aşama 2 başı (expo-system-ui hariç), T2 profil aralık testi → Aşama 6, yöntem id kontrolü + itemId tekrarı → Aşama 3, webp stub → Aşama 6, kart a11y label → Aşama 4, "ml" → Aşama 1b, seçici kenarlık → Aşama 2, not-found header rolü → Aşama 7, Ruling 12 ekran geri butonu → Aşama 2; diğerleri kapatıldı.

## Ertelenen küçük bulgular (görev incelemelerinden)

Triyajda 'kapatıldı' denenler dahil ham liste; hedef aşama triyaj satırındadır.

- Task 1: minor (deferred): app.json splash #208AEF ve adaptive icon #E6F4FE palet dışı → krem
- Task 1: minor (deferred): app.json userInterfaceStyle automatic → light düşünülmeli
- Task 1: minor (deferred): web/ios kalıntıları (app.json web.output server, ios.icon, assets/expo.icon, web/ios script'leri, react-native-web, react-dom)
- Task 1: minor (deferred): kullanılmayan bağımlılıklar (expo-symbols, expo-glass-effect, @expo/ui, expo-device, expo-web-browser, expo-image, expo-system-ui)
- Task 1: minor (deferred): yol/mutfagim/profil yer tutucuları aynı stil tekrarı (plan ayrı dosya istiyor)
- Task 1: minor (deferred): app/(tabs)/_layout.tsx:36 color parametresi yok sayılıyor, ternary gereksiz
- Task 1: minor (deferred): tabs testi yalnız etiketleri kontrol ediyor
- Task 1: minor (deferred): .gitignore'da 'example' kalıntısı, *.pem macOS yorumu altında
- Task 1: minor (deferred): .vscode/settings.json istenmemiş takım editör politikası
- Task 1: minor (deferred): ekranlarda fontSize/fontWeight theme dışında sabit
- Task 2: minor (deferred): profil aralık testi yalnız strength'i kapsıyor (sweetness/milkiness yok)
- Task 2: minor (deferred): validate.ts:29 etiket değerleri TAG_IDS'e karşı çalışma zamanında kontrol edilmiyor
- Task 2: minor (deferred): item ve tarif için aynı 'invalid id' mesajı (brief metni sabit)
- Task 2: minor (deferred): yöntem id'leri tarif içinde benzersizlik/desen kontrolü yok
- Task 3: minor (deferred): png stub Aşama 6'da webp'yi de kapsamalı (\.(png|webp)$)
- Task 3: minor (deferred): png mapper node_modules PNG'lerini de yakalıyor; gerekirse <rootDir>/assets ile sınırla
- Task 3: minor (deferred, plan-mandated): katalog testi veri içeriğini (etiket/profil/adım sayısı/path sırası) doğrudan doğrulamıyor
- Task 3: minor (deferred): tabs.test soğuk koşuda bir kez kaldı — CI'da tekrarlarsa timeout
- Task 3: minor (deferred): RECIPES sırası (espresso, latte, french-press) Keşfet görünüm sırasını belirliyor; brief belirtmiyor
- Task 4: minor (deferred): sıra testi seçili küme sırasıyla girdi sırası aynı — ["tatli","sert"] ile ayırt edici yapılmalı
- Task 4: minor (deferred): çift eşleşen tarif / boş etiketli tarif testleri yok (davranış doğru)
- Task 4: minor (deferred): boş kümede kopya dönmesi testle sözleşmeye bağlanmış
- Task 5: minor (deferred): zorluk metni caramel 12pt milk zeminde ~2.8:1 kontrast → espresso
- Task 5: minor (deferred): as never cast'inde TODO yok, Task 6'da kaldırılmalı
- Task 5: minor (deferred): "filtre tekrar basılınca kalkar" testi ara durumu doğrulamıyor
- Task 5: minor (deferred): kart Pressable'ın kendi accessibilityLabel'ı yok (isim + zorluk)
- Task 5: minor (deferred): sihirli sayılar (spacing.sm + 4, yükseklik 120, nokta 10)
- Task 5: minor (deferred): state tipi ReadonlySet (brief Set) — daha katı, sorun değil
- Task 5: minor (deferred): yarım genişlik düzeni testle kilitlenmemiş (jest düzen ölçmüyor) — Task 7'de telefonda görsel kontrol
- Task 6: minor (deferred): yöntem testinde eski yöntemin malzemesi (· 18 g) için negatif kontrol yok
- Task 6: minor (deferred): nameOf sözlükte olmayan id'de ham id gösteriyor (validatör yakalıyor)
- Task 6: minor (deferred): Ruling 2'nin canGoBack()=true dalı test edilmiyor
- Task 6: minor (deferred, plan-mandated): "ml" birimi tr.ts dışında
- Task 6: minor (deferred): seçici rolü button (radio/tab daha doğru, brief button istiyor); caramel kenarlık kontrastı; not-found başlığına header rolü yok
- Final: minor (deferred): mutedText yorumunda "krem üzerinde kullanma (4.11:1)" uyarısı yok → geri butonu görevinde tek satır yorum.
- Final: minor (deferred): contrast.test.ts ikinci test RecipeCard'ın espresso kullandığını doğrulamıyor; fazladan boş satır.
- Final: minor (deferred): Detay fotoğrafı üstünde krem şerit — Aşama 2/tasarım geçişinde kenardan kenara fotoğraf + translucent StatusBar.
- Final: minor (deferred): soğuk detay.test 56-60 sn; testTimeout semptomu örtüyor — tasarım geçişinde renderRouter yükü incelenebilir.
- Task 8: minor (deferred): geri butonunda basma geri bildirimi yok (android_ripple) → tasarım geçişi
- Task 8: minor (deferred): buton ScrollView ile kayıyor (bilinçli; donanım geri tuşu var) → tasarım geçişinde değerlendir
- Task 8: minor (deferred): açık fotoğrafta süt beyazı buton yalnız gölgeyle ayrışıyor → gerçek fotoğraflar (Aşama 6)
- Task 8: minor (deferred): butonun boyut/konum testi yok; test metinleri sabit (mevcut kalıp)
