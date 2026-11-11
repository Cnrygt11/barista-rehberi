# Kod İncelemesi — 2026-11-11 (main @ 10e16a4, Aşama 2 dahil)

Kapsam: `app/` ve `src/` (testler hariç 58 dosya, ~4.300 satır). Yöntem: `code-review-plugin:code-review`. Kodda değişiklik yapılmadı. Testler bu incelemede çalıştırılmadı.

Sonuç: 🔴 0 · 🟡 4 · 🟢 6. Güvenlikle ilgili bulgu yok.

| Seviye | Öncelik | Dosya:satır | Sorun | Öneri |
|----|----|----|----|----|
| 🟡 | P1 | `app/kahve/[id]/adim.tsx:124`, `:226-238`; `src/animation/SceneCanvas.tsx:406` | Zamanlayıcı çalışırken 250 ms'de bir yapılan tik tüm ekranı yeniden çizdiriyor. Bu da tüm adım sayfalarını ve her sahnenin ~100 Skia alt bileşenini yeniden çizdiriyor (`now` her sayfaya gidiyor, `onTimer` her çizimde yeni oluşuyor, `SceneCanvas`/`StepPage` için `memo` yok). | `SceneCanvas` ve `StepPage` `memo` ile sarılsın. `now` yalnızca zamanlayıcısı olan sayfaya verilsin. `onTimer` işleyicileri sabit olsun (`useMemo` ile adım sayısı kadar dizi). |
| 🟡 | P2 | `src/animation/SceneCanvas.tsx:399-403`, `:444-446` | Her `SceneCanvas` 3 Skia fontunu ayrı yüklüyor. Adım Modu'nda N sayfa × 3 font. | Fontlar bir kez yüklensin (`src/animation/SceneFonts.tsx` → `SceneFontsProvider` + context). `AdimScreen` bununla sarılsın. |
| 🟡 | P2 | `app/kahve/[id]/adim.tsx:226-238` | PagerView tüm sayfaları oluşturuyor, N Skia Canvas aynı anda bellekte. | Sahne yalnızca `Math.abs(i - index) <= 1` sayfalarda çizilsin. Diğerlerinde aynı `aspectRatio`'lu yer tutucu kullanılsın. |
| 🟡 | P2 | `src/animation/SceneCanvas.tsx:79-390` | Kare başına sahne nesnesi baştan oluşuyor ve sahne başına ~90 `useDerivedValue` var (daha önce ertelendi). | Yalnızca telefonda takılma görülürse: katman yuvası başına tek türetilmiş nesne `{y, height, color}`. |
| 🟢 | P2 | `src/animation/SceneCanvas.tsx` (562 satır) | Tek dosyada 15 alt bileşen. | `src/animation/scene/` klasörüne bölünsün. `SceneCanvas` yalnızca sahneyi birleştirsin. |
| 🟢 | P2 | `app/kahve/[id]/adim.tsx:65-136`, `:338-351` | Ekran dosyasında zamanlayıcı kancası ve `Pill` var. | `useStepTimers` → `src/domain/useStepTimers.ts`, `Pill` → `src/ui/`. |
| 🟢 | P2 | `adim.tsx:338`, `kahve/[id]/index.tsx:141-159`, `(tabs)/index.tsx:245-254`, `TimerBlock.tsx:399-411` | Hap biçimli buton stili 5 yerde tekrar ediyor. | Tek bir `src/ui/Button.tsx` (birincil ve ikincil). |
| 🟢 | P2 | `kahve/[id]/index.tsx:30-47`, `adim.tsx:167-174` | "Kahve bulunamadı" ekranı iki yerde ayrı yazılmış. | `src/ui/NotFound.tsx`. |
| 🟢 | P2 | `src/animation/timelines/index.ts:20` | `Part<any>` tip denetimini kapatıyor. | `{ [K in AnimationType]: Part<Extract<AnimationSpec, { type: K }>> }` |
| 🟢 | P2 | `app/kahve/[id]/adim.tsx:96` | İki zamanlayıcı aynı tikte biterse uyarı iki kez çalıyor. | `if (finished > 0) void alertTimerDone();` |

## Genel değerlendirme

Mimari sağlam: saf alan mantığı ve animasyon parçaları React'tan bağımsız ve test edilebilir, parçalar tek bir kayıt tablosundan seçiliyor. Sağlayıcılar tutarlı ve depolama hatalarına dayanıklı. TypeScript strict, metinler iki dilli sözlükten geliyor, erişilebilirlik düşünülmüş. Asıl öncelik Adım Modu'ndaki gereksiz yeniden çizimler (P1). Ortak buton ve dosya bölme önerileri Aşama 3–4'te yeni ekranlar gelmeden yapılırsa sonradan yapılacak işi azaltır.
