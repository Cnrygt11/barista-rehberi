# Devam Notu — Yeni sohbette buradan başla

- **Proje klasörü:** `C:\Users\acer\Desktop\barista-rehberi` (spec ve planlar `docs/superpowers/` altında)
- **Spec:** `docs/superpowers/specs/2026-11-10-barista-rehberi-design.md` (onaylı; §15 çok dil, depolama `expo-sqlite/kv-store`)
- **Tamamlananlar (main'e birleşti):**
  - Aşama 1 — İskelet (65f5f58..04e6f70). Kararlar ve ertelenenler: `docs/superpowers/asama-1-kararlar.md`
  - Aşama 1b — Çok dil (64d1626..f5b3ab5). Kararlar ve ertelenenler: `docs/superpowers/asama-1b-kararlar.md`
  - Kullanıcı ikisini de telefonda (Expo Go) doğruladı.
  - Tasarım geçişi "Bar tezgâhı": main'e birleşti (b865a3b..c0ae968). Kararlar ve ertelenenler: `docs/superpowers/tasarim-gecisi-kararlar.md`. Kullanıcı telefonda doğruladı (2026-11-11): iki dil, iki tema, Türkçe karakterler sorunsuz.
- **Aşama 2 — Animasyon sistemi ve Adım Modu:** main'e birleşti (47c920a..b2bfa3e). Spec `docs/superpowers/specs/2026-11-11-asama-2-animasyon-design.md`, plan `docs/superpowers/plans/2026-11-11-asama-2-animasyon.md`. Kararlar ve ertelenenler: `docs/superpowers/asama-2-kararlar.md`. Kullanıcı telefonda doğruladı (2026-11-11); telefonda bulunan iki hata (Reanimated LayoutMetrics uyarısı, ekran geçişlerinde beyaz parlama) düzeltildi.
- **Performans ve düzenleme turu:** main'e birleşti (31429e3..afa8c57), kullanıcı telefonda doğruladı. Kaynak: `docs/superpowers/reviews/2026-11-11-kod-inceleme.md`, plan `docs/superpowers/plans/2026-11-11-performans-duzenleme.md`. Yapılanlar: ortak `src/ui/Button.tsx` (birincil/ikincil, `on`, `minHeight`, `compact`) ve `src/ui/NotFound.tsx`; `src/domain/useStepTimers.ts` (aynı tikte tek uyarı); `src/ui/StepPage.tsx` ve `SceneCanvas` `memo` (zamanlayıcı tikinde yalnızca ilgili sayfa çizilir); `src/animation/SceneFonts.tsx` (`SceneFontsProvider`); sahne yalnızca görünen sayfa ve komşularında; `SceneCanvas` alt bileşenleri `src/animation/scene/` altında; `PARTS` tipli. Yeni ekranlarda butonlar için `Button`, "bulunamadı" için `NotFound` kullanılır. Ertelenen: sahne başına ~90 `useDerivedValue` (yalnızca telefonda takılma görülürse).
- **Ardından:** Aşama 3 (Mutfağım: envanter, yapılabilirlik, alışveriş listesi). Önce `superpowers:brainstorming`, sonra `superpowers:writing-plans`.
- **Kalıcı kural:** Aşama 1b'den sonra yazılan her kullanıcı metni ve tarif metni baştan iki dilli (`tr` + `en`) yazılır (AGENTS.md kuralları).
- **Yürütme yöntemi:** Subagent-driven (kullanıcının seçimi). Kullanıcı aşamalar arasında durmadan devam edilmesini istiyor; kontrol listeleri işi durdurmadan iletilir.
- **Dil:** Kullanıcıyla Türkçe konuşulur.
- **GitHub:** `https://github.com/Cnrygt11/barista-rehberi`. Commit'ler oraya gönderilir. VM'de GitHub kimlik bilgisi olmadığı için gönderme şöyle yapılır: cihazda `git bundle create <dosya> main..<dal>` → `device_stage_files` → bulut klonunda (`add_repo` ile, push erişimi) `git fetch <bundle> <dal>:<dal>` → `git push origin <dal>`.
- **Ortam:**
  - Kullanıcının bilgisayarı Windows. Komutlar masaüstü uygulamasının Linux VM'inde (`device_bash`) çalışır. Telefon Android, Expo Go (SDK 58) kullanılıyor.
  - Telefonda test için kullanıcı kendi Windows terminalinde `npm install` ve `npx expo start` çalıştırır.
  - **Her yeni oturumda** klasör için `device_request_delete_permission` istenir; yoksa git kilit dosyalarını silemez (oturum yenilenince izin düşer).
  - Bağlı Windows klasörü yavaş: testler VM'de `$HOME/build` kopyasında koşar (`rsync -a --delete --exclude node_modules --exclude .git --exclude .superpowers <repo>/ $HOME/build/`, sonra `npx tsc --noEmit` ve `npm test`). Kopya silinmişse kopyalanıp `npm ci` çalıştırılır.
  - `device_bash` arka plan işleri çağrı bitince donar/ölür; testler ön planda koşulur. Çağrı süresi bazen ~60 sn ile sınırlı olabiliyor: o durumda testler gruplar hâlinde koşulur (`src/content src/domain src/strings src/i18n` / `src/animation src/theme src/ui` / `__tests__/adim` / diğer `__tests__` + `src/feedback`). Sıcak tam suite ~25 sn.
  - `git commit -a` kullanılmaz; dosyalar adıyla eklenir (Windows `npm install`'ın `package-lock.json` değişikliği yanlışlıkla commit'e girmesin).
  - Kullanıcının Windows'taki `npm install`'ı `package-lock.json`'dan bazı `"dev": true` satırlarını siler; bu değişiklik commit'lenmez, `git checkout -- package-lock.json` ile geri alınır.

## Alt ajanlar için zorunlu kural

Alt ajanlar skill'leri **kendiliğinden yüklemez** (superpowers'ın başlangıç talimatı alt ajanlarda devre dışıdır). Bu yüzden ana ajan, gönderdiği **her alt ajan isteminin başına** o görev için gereken skill'leri açıkça yazar ve "işe başlamadan önce Skill aracıyla bunları yükle" der:

- **Uygulayıcı (her görev):** `superpowers:test-driven-development`, `andrej-karpathy-skills:karpathy-guidelines`, `superpowers:verification-before-completion`. Test beklenmedik şekilde kalırsa `superpowers:systematic-debugging`.
- **Uygulayıcı (ekran veya animasyon görevi):** yukarıdakilere ek olarak `frontend-design:frontend-design`.
- **Uygulayıcı (Aşama 5):** yukarıdakilere ek olarak tabloda Aşama 5 için listelenen `backend-design` skill'leri.
- **Değerlendirici:** `superpowers:receiving-code-review` kurallarına uygun, kanıta dayalı bir inceleme. Aşama sonundaki tüm dal incelemesinde `code-review:code-review`.
- **Security Guidance uyarıları:** Alt ajan bir uyarı görürse onu atlamaz, raporuna yazar. Ana ajan da her görev sonunda alt ajanın raporunda güvenlik uyarısı olup olmadığını kontrol eder.

Alt ajanın raporunda yüklediği skill'ler listelenmelidir. Listede eksik varsa ana ajan görevi tekrar gönderir.

## Kullanıcının kuralı: yüklediği skill'ler, gerektiği her yerde kullanılır

| Ne zaman | Skill |
|---|---|
| Planı yürütürken | `superpowers:subagent-driven-development` |
| Her görevde kod yazmadan önce | `superpowers:test-driven-development` |
| Kod yazarken ve gözden geçirirken | `andrej-karpathy-skills:karpathy-guidelines` |
| Bir test beklenmedik şekilde kalırsa veya hata çıkarsa | `superpowers:systematic-debugging` |
| "Bitti" demeden önce | `superpowers:verification-before-completion` |
| Görev ve aşama sonu incelemesi | `superpowers:requesting-code-review`, `code-review:code-review` |
| İnceleme geri bildirimi gelince | `superpowers:receiving-code-review` |
| Aşama bitince | `superpowers:finishing-a-development-branch` |
| Ekran ve bileşen tasarımı (Aşama 1 Task 5–6, Aşama 2 animasyonlar, sonraki tüm ekranlar) | `frontend-design:frontend-design` |
| Sonraki aşamanın planı | önce `superpowers:brainstorming` (gerekirse), sonra `superpowers:writing-plans` |
| Aşama 5 (Firebase, Google girişi, senkron) | `backend-design:think-before-coding`, `auth-and-authorization`, `data-modeling-discipline`, `idempotency-and-side-effects` (merge/senkron), `error-handling-as-design`, `security-discipline`, `observability-by-default` (Crashlytics), `testing-with-discernment`. Firestore kuralları için `backend-design:security-reviewer` ajanı. |
| Aşama 7 (yayın öncesi) | `backend-design:security-reviewer`, `code-review:code-review` |
| Aşama 6 (thumbnail fotoğrafları) | `image-generation:image-generation`. 29 kahve için tek bir şablon prompt yazmak (aynı açı, ahşap masa, ışık, krem arka plan, kare kadraj; spec §10.3). Görselleri kullanıcı kendi aracıyla üretir. |
| **Her zaman (otomatik)** | **Security Guidance eklentisi.** Çağrılan bir skill değil, kendi kendine çalışan kancalardan (hook) oluşuyor: dosya düzenlerken kalıp tabanlı uyarılar verir, iş bitince diff'i inceler, commit'leri denetler (injection, XSS, SSRF, gömülü sırlar vb.). Uyarıları **asla atlama veya bastırma**. Her uyarıyı ya düzelt ya da neden yanlış alarm olduğunu kullanıcıya açıkla. Özellikle Aşama 5'te Firebase yapılandırması ve anahtarlar, Aşama 7'de yayın derlemesi için önemli. |
