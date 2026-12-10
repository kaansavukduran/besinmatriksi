# Güncel durum

5 Aralık 2026 · `kaansavukduran/besinmatriksi` · `main`.

- B298 ve `1.1.2-beta.97` açık önerilerinde referansı ≤30 g ile karşılayan yoğun kaynaklara yaklaşık gram (`gramsForReference`) ve açıklama ekler; uygulamada üst sınır (UL) verisi yok, EFSA UL tablosu bu ortamdan erişilemedi.
- B297 ve `1.1.2-beta.96` açık önerilerinden tuzu çıkarır (`GAP_SKIP_IDS`), iyot için kaynak notu ekler ve sofra tuzu notunu FDC 746775 iyotlu tuz ölçümüyle düzeltir.
- B295 ve `1.1.2-beta.95` bilinmeyen `#/food/<id>` bağlantısını Keşfet aramasına çevirir (`missingFoodQuery`). B296 veri denetimi: depodaki CoFID alt kümesi iyot için tükendi, ALA verisi yok; yeni değer eklenmedi.
- B294 ve `1.1.2-beta.94` Ayar kartlarını daraltılabilir yapar (cihazda saklanan `bm.settingsFold.v1`; varsayılan hepsi açık, arama ve bölüm düğmesi içeriği gösterir). Hepsi daraltılınca telefonda 1.917 px.
- B291–B292 ve `1.1.2-beta.93` Ayarlar kaydırıcılarını iki satıra, kısayolları ızgaraya indirir (telefonda 10.779 → 10.371 px) ve FNDDS girdisi tamamen bitkisel 9 tarif ile tek bileşenli 5 kaydı vegan filtresine alır (diyet sınıfı bilinmeyen 226 → 212; hayvansal olmayan 110 → 96).
- B290 ve `1.1.2-beta.92` Ayarlar aramasının WebKit'te kartları gizlemesini düzeltir.
- B286–B289 ve `1.1.2-beta.91` CI'ı kıran filtre notu/temizleme erişimini onarır, yeni kurulumda cihaz temasını izler, Ayarlar'a başlık ve Günlük'e "Bugün neyim eksik?" ekler.
- B285 ve `1.1.2-beta.90` 923 besin ve 1.102 biçim. Baldo ve Osmancık pirinci, bazlama, dondurulmuş mantı, poğaça ve pizza ürün etiketleri eklendi.
- B284 ve `1.1.2-beta.89` 917 besin ve 1.096 biçim. Balık ve yumurta için Ciqual, üç amino asit profili için MEXT ve altı ürün etiketi eklendi. Beş biçim yalnız hacim verisi içerir.
- B283 ve `1.1.2-beta.88` arama filtrelerini tek panelde tutar, odağı aramaya döndürür ve mobilde etkin tarifi öne alır.
- B282 ve `1.1.2-beta.87` Keşfet kartını, sıralamayı ve ayrıntıyı aynı biçime bağlar. Dört meyve suyu mevcut biçimiyle İçecekler’de listelenir. Yedi SR28 kaydı Keşfet’e taşındı.
- B281 ve `1.1.2-beta.86` Keşfet’te günlük ve tarif hedeflerini, tarif teyidi ve geri almayı ve ondalıklı malzeme miktarlarını gösterir.
- B280 katalogda 899 besin ve 1.072 biçim. Beş yeni biçimde 142 kaynaklı alan. Gram başına 14 enerji ve 65 lif alanı boş. Dört biçim yalnız hacim temelinde veri içerir. [Araştırma ve açıklar](../docs/DATA_RESEARCH.md#b280-okara-bezelye-sürgünü-kuru-longan-ve-yulaf) · Envanter `node scripts/report-data-gaps.mjs`.
- Ciqual toplam K2 ile MK-4, etiket hacmi ile gram ağırlığı ve farklı örneklerin değerleri kendi kaynaklarıyla izlenir.
- Sonraki veri turunda eksik biçimi açık lisanslı kaynağın türü, hazırlanma biçimi ve yenebilir 100 g temeliyle eşleştir. [Durum kaydı](../project_state/CURRENT_STATE.json) · [Sürüm notları](../docs/RELEASE_NOTES.md)
