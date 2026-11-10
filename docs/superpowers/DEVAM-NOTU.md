# Devam Notu — Yeni sohbette buradan başla

- **Proje klasörü:** `C:\Users\acer\Desktop\barista-rehberi` (spec ve plan `docs/superpowers/` altında)
- **Spec:** `docs/superpowers/specs/2026-11-10-barista-rehberi-design.md` (onaylı)
- **Sıradaki iş:** `docs/superpowers/plans/2026-11-10-asama-1-iskelet.md` (onaylı)
- **Yürütme yöntemi:** Subagent-driven (kullanıcının seçimi)
- **Dil:** Kullanıcıyla Türkçe konuşulur.
- **Ortam:** Kullanıcının bilgisayarı Windows. Komutlar masaüstü uygulamasının Linux VM'inde (`device_bash`) çalışır. Telefonda test için kullanıcı `npm install` ve `npx expo start` komutlarını kendi Windows terminalinde çalıştırır. Telefon Android, Expo Go kullanılıyor.
- **Önceki engel:** npm deposuna ağ erişimi yoktu (proxy 403). Kullanıcı ağ ayarını açtı. İlk iş: `curl -sS -o /dev/null -w "%{http_code}" https://registry.npmjs.org/expo` → 200 olmalı.
- **Git:** VM'de git, kilit dosyalarını silebilmek için silme izni ister. İlk iş klasör için `device_request_delete_permission` istenir, sonra `git init`.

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
