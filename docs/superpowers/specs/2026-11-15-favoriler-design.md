# Favoriler ve en sık yapılanlar (kısa tasarım)

Tarih: 2026-11-15. Yayın öncesi üç işin ikincisi. Kullanıcı tasarımı baştan onayladı ("tasarımı yap ve direkt uygulamaya başla"); aşağıdaki "Claude'un kararı" işaretli maddeler kullanıcıya sonradan bildirilir.

## Niyet

Kullanıcı sevdiği ve sık yaptığı kahvelere Keşfet'ten hızlıca ulaşmak istiyor.

## Kullanıcının kararları (2026-11-13)

- Detay'da kahveyi favorilere ekleyen/çıkaran kalp düğmesi.
- Keşfet'in üstünde iki şerit: **"Favorilerin"** ve **"En sık yaptıkların"**.
- "En sık yaptıkların": kullanıcının kendi "Yaptım!" kayıtlarından en çok yapılan **5** kahve, kartta **×N** sayısıyla; eşitlikte **son yapılan önce**.
- Boş şerit görünmez.
- Favoriler kullanıcı kaydında `{ ids, updatedAt }` (Aşama 5 birleştirmesi envanterle aynı kural: `updatedAt` büyük olan kazanır).

## Claude'un kararları

- **Şerit sırası:** Favorilerin → En sık yaptıkların → (mevcut) mutfak tanıtımı ya da Yapabileceklerin / Bir eksikle → filtreler. Favori ve sık yapılanlar mutfaktan bağımsızdır; mutfak boşken de görünür.
- **Favorilerin sırası:** en son eklenen önce.
- **En sık yaptıkların:** en az bir kez yapılan kahveler girer (eşik yok); sayım tüm yapışları sayar (XP'nin 5 tekrar sınırı burada yok). Katalogda olmayan tarif sayılmaz ve gösterilmez (mevcut kural).
- **Kalp düğmesi:** Detay fotoğrafının sağ üst köşesinde, geri düğmesinin karşısında, aynı yuvarlak düğme biçiminde. Dolu kalp = favori. Ekran okuyucu: "Favorilere ekle" / "Favorilerden çıkar"; etiket yapılacak işi söyler, ayrıca "seçili" bildirilmez (inceleme: TalkBack "Favorilerden çıkar, seçili" diye çelişkili okuyordu).
- **Şerit kartındaki not:** mevcut "Eksik: …" satırı genel bir nota dönüşür; sık yapılanlarda "×7" yazar, ekran okuyucu "7 kez yapıldı" okur.
- **Kayıt:** `user-state` v5 (`favorites`); v1–v4 kayıtlar boş favorilerle okunur. Bozuk favori listesi yalnızca o bölümü boşaltır. Katalogda olmayan favori id'si saklanır, gösterilmez.
- **Yazım:** favori değişikliği envanter gibi toplanıp tek yazımla kaydedilir.

## Hedef dışı

- Keşfet kartlarında kalp (kartlar küçük, yanlışlıkla dokunulur — 2026-11-13).
- Tüm kullanıcıların popüler kahveleri (sunucu gerekir; en erken Aşama 5).
- Favoriler için ayrı sekme.

## Yaklaşımlar

1. **Favoriler mevcut kullanıcı kaydında (seçilen, kullanıcı kararı)** — tek kayıt, tek birleştirme yolu.
2. Ayrı kv anahtarı — Aşama 5'te ikinci birleştirme yolu; reddedildi.
3. Sık yapılanlar için ayrı sayaç kaydı — "Yaptım!" kayıtları zaten var; reddedildi (çift kaynak).
