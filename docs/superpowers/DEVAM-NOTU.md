# Devam Notu — Yeni sohbette buradan başla

- **Proje klasörü:** `C:\Users\acer\Desktop\barista-rehberi` (spec ve plan `docs/superpowers/` altında)
- **Spec:** `docs/superpowers/specs/2026-11-10-barista-rehberi-design.md` (onaylı)
- **Sıradaki iş:** `docs/superpowers/plans/2026-11-10-asama-1-iskelet.md` (onaylı)
- **Yürütme yöntemi:** Subagent-driven (kullanıcının seçimi)
- **Dil:** Kullanıcıyla Türkçe konuşulur.
- **Ortam:** Kullanıcının bilgisayarı Windows. Komutlar masaüstü uygulamasının Linux VM'inde (`device_bash`) çalışır. Telefonda test için kullanıcı `npm install` ve `npx expo start` komutlarını kendi Windows terminalinde çalıştırır. Telefon Android, Expo Go kullanılıyor.
- **Önceki engel:** npm deposuna ağ erişimi yoktu (proxy 403). Kullanıcı ağ ayarını açtı. İlk iş: `curl -sS -o /dev/null -w "%{http_code}" https://registry.npmjs.org/expo` → 200 olmalı.
- **Git:** VM'de git, kilit dosyalarını silebilmek için silme izni ister. İlk iş klasör için `device_request_delete_permission` istenir, sonra `git init`.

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
| **Her zaman (otomatik)** | **Security Guidance eklentisi.** Çağrılan bir skill değil, kendi kendine çalışan kancalardan (hook) oluşuyor: dosya düzenlerken kalıp tabanlı uyarılar verir, iş bitince diff'i inceler, commit'leri denetler (injection, XSS, SSRF, gömülü sırlar vb.). Uyarıları **asla atlama veya bastırma**. Her uyarıyı ya düzelt ya da neden yanlış alarm olduğunu kullanıcıya açıkla. Özellikle Aşama 5'te Firebase yapılandırması ve anahtarlar, Aşama 7'de yayın derlemesi için önemli. |
