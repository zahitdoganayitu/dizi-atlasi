> **Not (7 Kas 2026):** Bu içerik kesin kural değil, çalışma varsayımıdır. Yararlan, ama işe uyup uymadığını, kanıtını ve güncelliğini sorgula; sonuca göre düzelt.
> **Kaynak ve Tarih:** 7 Aralık 2026 — 3 uzman ajanla çapraz tarama (Reddit `r/Serializd`, `r/TVTime`, `r/trakt`, `r/TraktRejects`, `r/queueapp`, `r/television`, App Store/Google Play yorumları, Ekşi Sözlük, TechCrunch ve resmi API dokümanları). Gözden geçirme: ticari/genel lansman öncesi.

# Dizi Puanlama & Keşif Uygulamaları Araştırması ve Farklılaşma Stratejisi

## 1. Pazarın Güncel Durumu (2025–2026 Kırılmaları)

1. **TV Time kapandı (15 Temmuz 2026 — Çok güçlü kanıt):** 26+ milyon indirmeli pazar lideri TV Time, Whip Media / Blue Torch Capital tarafından kapatıldı; verilerin silinmesi büyük bir "veri mülkiyeti / kapanma travması" ve milyonlarca göçmen kullanıcı yarattı.
2. **Trakt sert ücret duvarı koydu (Çok güçlü kanıt):** VIP abonelik yıllık $60'a çıktı, ücretsiz katmana 100–250 öğelik liste sınırı ve 3. parti senkron kısıtı geldi (`r/TraktRejects` topluluğu oluştu).
3. **Letterboxd hâlâ çok sezonlu dizileri açmadı (Çok güçlü kanıt):** Yalnız mini diziler var; tam dizi desteği hâlâ geliştirme aşamasında.
4. **Aktif Rakipler ve Konumları:**
   - **Serializd:** "Dizi için Letterboxd". Ücretsiz, sosyal yorum ve bölüm/sezon günlüğü odaklı. Zorunlu koyu tema; TV Time göçü sonrası hız/sunucu şikayetleri ve zayıf algoritmik öneri eleştirisi var.
   - **Queue:** Arkadaşla ortak dizi seçme (Swipe/Spinner), Z kuşağı odaklı, açık/koyu tema destekli ama gelişmiş özellikler `Queue+` aboneliğinde.
   - **Taste.io:** Bölüm takibinden ziyade psikolojik zevk eşleşmesi ve çift uyumu (Partner Sync); temiz açık tema destekleyen nadir örneklerden.
   - **Simkl & Showly:** Otomatik bölüm/anime takibi; Showly açık temayı ücretli pakette satıyor, Simkl web zorunlu koyu tema.
   - **Türkiye Ekosistemi:** **Sinefil.com** (güçlü arşiv ama resmi mobil uygulaması yok), **TurkceAltyazi.org** ve **Beyazperde** (eski portal yapısı), **Apple Notlar / WhatsApp kendine mesaj / Notion** (en yaygın gerçek alışkanlık).

## 2. Kullanıcıların En Büyük Acı Noktaları (Kanıt Gücüyle)

- **[ÇOK GÜÇLÜ KANIT] Not Defterinden Uygulamaya Geçiş İşkencesi:** Mevcut uygulamalar sadece `.csv`/`.zip` kabul ediyor. Apple Notes veya WhatsApp'ta `Shogun 4.5` şeklinde 80 satır tutan biri tek tek aratıp girmek zorunda kalıyor.
- **[ÇOK GÜÇLÜ KANIT] Öneri Motorlarında Negatif Sinyal Körlüğü ve "Hep Aynı 20 Dizi":** Düşük puan verilen (*Chernobyl 1.0* gibi) veya yarım bırakılan işler algoritmayı eğitmiyor; kullanıcılar çareyi listelerini kopyalayıp ChatGPT/Claude'a yapıştırmakta buluyor.
- **[GÜÇLÜ KANIT] Bölüm Bölüm İşaretleme Yorgunluğu (Micro-management Burnout):** Yüzlerce bölümü tek tek tiklemek iş tablosu doldurmak gibi hissettiriyor; sadece diziyi/sezonu puanlayıp ne izleyeceğini bulmak isteyen büyük bir kitle var.
- **[ORTA-GÜÇLÜ KANIT] Türkiye Yayın Platformu Uyumsuzluğu:** Yabancı uygulamalarda ABD katalogları baz alınıyor; Max (eski BluTV), GAİN, Exxen, TOD, MUBI TR bilgisi eksik veya yanlış.
- **[NİŞ AMA DEĞERLİ KANIT] Koyu Tema Dayatması:** Çoğunluk gece koyu tema kullansa da astigmatı olanlar ve gündüz kullananlar rakiplerin %90'ındaki zorunlu siyah arayüzden şikayetçi. Editoryal açık tema anında görsel kimlik ayrışması sağlıyor (gece kullanımı için ileride isteğe bağlı sıcak koyu mod eklenebilir).

## 3. Veri Kaynakları Karşılaştırması

| Kaynak | Türkçe Ad & Özet | TR Platform (`watch/providers`) | Afiş & Kadro | Lisans / Maliyet |
|---|---|---|---|---|
| **TVMaze API** *(Şu anki canlı arama/afiş katmanı)* | Zayıf (çoğu İngilizce) | Yok (yalnız orijinal kanal) | İyi (`medium`/`original`) | **Ücretsiz & Anahtarsız** (CC BY-SA 4.0, ticariye de açık) |
| **TMDB API** *(Önerilen birincil yükseltme)* | **Çok Güçlü** (`tr-TR`) | **Var** (`watch_region=TR`, JustWatch tabanlı) | **Çok Güçlü** (`image.tmdb.org` + `aggregate_credits`) | Kişisel/reklamsız ücretsiz; ticari gelirde ~$149/ay (Cloudflare Worker proxy ile anahtar gizlenir) |
| **Trakt API** | Var | Bağlantı bazlı | Görsel hotlink **yasak** | Ticari ücretsiz katman var ama görsel kısıtı ağır |
| **IMDb / OMDb** | Türkçe özet yok | Yok | Düşük / ücretli | Resmi IMDb API kurumsal (on binlerce $/yıl) |

## 4. Dizi Atlası Nerede Savunulabilir Fark Yaratır?

1. **Sıfır Sürtünmeli "Notlardan Yapıştır" Onboarding'i:** Apple Notes / WhatsApp listesini ham metin olarak yapıştırıp saniyeler içinde puanlı ve afişli arşive dönüştürme *(uygulamaya `+ Dizi Ekle > Notlardan Yapıştır` olarak eklendi)*.
2. **Negatif Sinyali ve "Aykırılık Cetveli"ni Okuyan Zevk Motoru:** Sadece neyi sevdiğini değil, herkes överken neyi sevmediğini (*Sen vs Genel İzleyici sapması*) hesaba katan dürüst öneri motoru + "Yarım Bıraktım (DNF)" sinyali.
3. **Bölüm Hamallığı Olmadan Hızlı Makro/Sezon Puanlama + İkili Kıyas (`A mı daha iyiydi B mi?`):** Puan yığılmasını çözen 3 saniyelik kıyaslama ve sezon kırılma eğrisi.
4. **Showrunner / Yaratıcı İmzası & Ruh Hali / Taahhüt Filtresi:** "Dram" gibi kaba etiketler yerine *"Akşam yorgunum, 30 dk altı kuru mizah"* veya *"Finali tamamlanmış tek sezonluk zeka oyunu"* filtresi.
5. **Türkiye Platform Radarı + Yerel-Öncelikli Veri Mülkiyeti:** TMDB `TR` sağlayıcılarıyla *"Elimdeki aboneliklerde zevkime %90 uyanlar"* filtresi ve TV Time gibi kapanma riskine karşı verinin her zaman kullanıcının cihazında/JSON yedeğinde kalması.
