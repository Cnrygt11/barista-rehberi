# Aşama 1b — Kararlar ve ertelenen işler

SDD defterinden (`.superpowers/sdd/asama-1b-cok-dil/progress.md`) aktarıldı; çalışma alanı silindiği için kalıcı kayıt budur. Aşama 1b `main`'e birleştirildi (64d1626..f5b3ab5).

## Kontrolcü kararları (Ruling)

- Ruling 1: Task 3 dosya listesine app/(tabs)/yol.tsx ve app/(tabs)/mutfagim.tsx eklenir (tr.common.comingSoon → t.common.comingSoon) — plan Step 4'te kodda doğrudan tr erişimi kalmamasını şart koşuyor; bu iki dosya listede unutulmuş — yanlışsa: iki satır geri alınır.
- Ruling 2: expo-sqlite/kv-store ve expo-localization için jest mock'ları paylaşılan bir kurulum dosyasında (package.json jest.setupFiles → jest.setup.ts) tanımlanır; Task 1 kurar (kendi testleri için), Task 3 tüm ekran testlerinin bundan yararlandığını doğrular; testler başına dil/kayıtlı değer ayarlanabilir olmalı — plan Task 3'te "kv-store ve localization sahte; başlangıç dili test başına ayarlanabilir" diyor ve kök layout tüm ekran testlerine provider'ı taşıyor — yanlışsa: her test dosyasında ayrı jest.mock.
- Ruling 3: "ml" (ve "g", "°C") metrik birim sembolleri çeviri metni değildir (spec §15: birimler iki dilde de metrik) — Porsiyon satırı `${t.detay.serving}: ${servingMl} ml` olarak kalır; Aşama 1 ertelenen bulgusu bu gerekçeyle kapatılır — yanlışsa: t.units.ml eklenir.
- Ruling 4: package-lock.json çalışma ağacı değişikliği (Windows npm install, "dev": true silinmesi) git checkout ile geri alındı — Aşama 1 Ruling 10 ile aynı — yanlışsa: kullanıcının npm install'ı yeniden üretir.
- Ruling 5: Final review'un tek "Aşama 2'den önce" önerisi (AGENTS.md i18n kuralları) merge öncesi küçük bir görevle eklenir (Task 5); diğer Minor'lar triyajdaki aşamalara ertelenir — yanlışsa: üç satır.

## Aşama sonu incelemesi ve triyaj

- Final review (opus): Ready to merge — Yes. Critical/Important yok. Minor: M1 RTL dilli telefonda İngilizce arayüz aynalanabilir (supportsRtl) → ERTELE tasarım geçişi / en geç Aşama 5 dev build; M2 AGENTS.md'de i18n kuralları ve test mock varsayılanı ("en") yok → Aşama 2'den önce; M3 getLocales testi ayırt edici değil + null durumunda [] yerine [{languageCode:null}] → Aşama 4; M4 tr "Aeropress" / en "AeroPress" → Aşama 6; M5 package-lock çalışma ağacı değişikliği (Ruling 10 ile aynı).
- Deferred triage: T1 TR/tr-TR KAPAT; T1 async kv mock → Aşama 3; T1 app.json plugin KAPAT; T1 getLocales testi → Aşama 4; T2 moka EN → Aşama 6; T2 optional chaining KAPAT; T2 tip tr testi KAPAT; T2 prettier → Aşama 6 başı; T3 Profil kontrast → tasarım geçişi; T3 Profil a11y testi → Aşama 4; T3 x/3 KAPAT.

## Ertelenen küçük bulgular (görev incelemelerinden)

Hedef aşama triyaj satırındadır.

- Task 1: minor (deferred): pickInitialLang "TR"/"tr-TR" → en (languageCode normalde küçük iki harf)
- Task 1: minor (deferred): mock yalnız senkron kv API'si sağlıyor; async getItem/setItem yok (Aşama 3 store kalıcılığı için genişletilmeli)
- Task 1: minor (deferred): app.json'a eklenen expo-localization/expo-sqlite plugin'leri Expo Go'da etkisiz, zararsız
- Task 1: minor (deferred): getLocales-throws testi cihaz dilini ayarlamıyor (beklenen "en" mock varsayılanıyla aynı); getLocales hatası + geçerli kayıt testi yok
- Task 2: minor (deferred): latte moka adım 2 EN "level and without tamping" → "level and untamped" (çeviri cilası; Aşama 6 içerik gözden geçirmesi)
- Task 2: minor (deferred): checkText'te text?.[lang] tip açısından gereksiz optional chaining
- Task 2: minor (deferred): tip için yalnız en-boş testi var
- Task 2: minor (deferred): uzun tek satırlık { tr, en } nesneleri, biçimlendirici yok (eslint/prettier kararı Aşama 7)
- Task 3: minor (deferred): Profil boş seçenek simgesi/kenarlığı caramel milk üzerinde ~2.8:1 (<3:1) → mutedText; tasarım geçişi
- Task 3: minor (deferred): Profil a11y yapısı (radiogroup, header, ≥44 dp, safe-area) testle kilitli değil
- Task 3: minor (deferred): ProfileDots "x/3" biçimi dilden bağımsız sabit (sayısal)
