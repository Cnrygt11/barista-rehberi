# Tasarım Geçişi "Bar Tezgâhı" — Kararlar ve Ertelenenler

- **Dal:** `tasarim-gecisi` (b865a3b..c0ae968), main'e birleşti ve GitHub'a gönderildi. Telefonda doğrulama bekliyor.
- **Testler:** 20 suite, 141 test (83 eski + 58 yeni). `tsc` temiz. Soğuk ve sıcak çalıştırma geçti.

## Yürütme sırasında verilen kararlar

1. Çalışma `main` yerine `tasarim-gecisi` dalında yapıldı.
2. Görev 1, kontrast yardımcısını kopyaladı. `contrast.test.ts` Görev 5'te silindi. `colors` kilidi `src/ui/__tests__/theme.test.ts` dosyasında duruyor.
3. Görev 3, `ProfileDots.tsx` dosyasını silebilmek için Detay'daki üç kullanımı `ProfileMeter`'a çevirdi.
4. Eski `typography` ve `mutedText` kullanımları dokunulan dosyalarda kaldırıldı. Görev 5 son kalanları da temizledi.
5. **`app.json` `userInterfaceStyle`: `"light"` → `"automatic"`.** Bu ayar `"light"` kaldıkça "Sistem" modu telefonda hiçbir zaman koyuya geçemezdi.
6. **Big Shoulders satır yükseklikleri ≈1,2 kat yapıldı.** Yeni değerler: display 44/52, displaySmall 28/34, hero 52/62, number 32/38, numberSmall 28/34, unit 16/20. Spec §3.3 bu değerlere göre güncellendi. Son incelemedeki ölçüme göre eski değerlerde p, y, ç ve ş harflerinin alt kısmı kırpılacaktı. Geri almak için yalnızca `src/theme/typography.ts` değiştirilir.

## Ertelenen küçük işler

- Palet testinde tablonun tamamı birebir karşılaştırılmıyor. `textMuted`, `number`, `track` ve `divider` yalnızca kontrastla doğrulanıyor.
- `@expo-google-fonts/big-shoulders-display` paketi npm'de "deprecated" olarak işaretli. Font Google Fonts'tan kaldırılmış ama paket çalışıyor ve Türkçe karakterlerin hepsi fontta var. SDK yükseltmelerinde kontrol edilmeli.
- `systemScheme.ts` dosyasındaki gerçek `useColorScheme` eşlemesinin testi yok (testlerde taklit ediliyor).
- Pasif sekme etiketi ve ikonu ile StatusBar stili için test yok. `findTabBar`, React Navigation'ın iç yapısına bağlı.
- Köşe değerleri (20, 14, 16, 999) koda doğrudan yazıldı. `radius` dışa aktarımı artık kullanılmıyor.
- Detay'da rakam ve birimi ekran okuyucuda iki ayrı yerde duruyor.
- `Segmented` bileşeninde seçili seçeneğin dalga (ripple) rengi zor seçilebilir.
- Profil'deki bölüm başlıkları, radiogroup etiketini tekrarlıyor.
- Profil ve Yakında sayfa başlıkları testte doğrulanmıyor.
- Karttaki 16 puntoluk "ml" birimi `number` rengini kullanıyor. Spec bu rengi 24 punto ve üstüne ayırıyor. Kart zemininde kontrast yaklaşık 4,8:1.
- Alt ajanların docs.expo.dev isteği reddedildi. API'ler kurulu paketlerin tipleriyle doğrulandı.
