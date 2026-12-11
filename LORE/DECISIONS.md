# Kalıcı kararlar

## DEC-20261112-hayvansal-katalog

Kabul edildi. Hayvansal besinler etiketli ve gizlenebilir. Bitkisel ağırlıklı katalogda filtreleme ve sınıflandırma açık kalır. [Veri kuralları](DATA.md)

## DEC-20261115-baslik-fontu

Kabul edildi. Fragaria kimliği için başlıklarda Bricolage Grotesque kullanılır. Seçili erişilebilir yazı tipleri başlıkları da etkiler. [Tipografi](../docs/DEPENDENCIES.md)

## DEC-kesfet-arama

Kabul edildi. Keşfet aramayla açılır. Kuru meyve, yapraklılar, kökler ve soya kendi üst kategorilerini paylaşır. [Keşfet](../src/views/explore.js) · [Kategori ağacı](../src/catalog-tree.js)

## DEC-20261123-forge-zamanlamasi

Kabul edildi. Kullanıcının isteğiyle zamanlanmış Forge kapalıdır. Forge açık isteğin kapsamıyla ve etkin oturumda yürür. [Durum kaydı](../project_state/CURRENT_STATE.json)

## DEC-20261205-varsayilan-tema

Kabul edildi. Yeni kurulum cihazın açık/koyu tercihini izler (`theme: 'system'`); B141'deki sabit açık varsayılanın yerini alır. Gerekçe: koyu tema kullanan cihazda açılış ekranı koyu, uygulama açık geliyordu. Kayıtlı tema seçimi (açık dahil) değişmez; Ayarlar'da "Cihaz teması" düğmesi vardır. Kaan 5 Aralık 2026 planında onayladı. [Ayarlar](../src/settings.js)

## 11 Aralık 2026 · B291 · Keşfet

Onaylanan birleşik akışta miktar ve değerler kayıttan önce gelir. Günlüğe eklemede varsayılan plan korunur. Tarih ve hedef tarif kayıt anında görünür. Biçimler aynı gramda karşılaştırılır. Hacimden ağırlık tahmin edilmez. Önceki davranış için taban `26d3083`, tarayıcı testi [portion.spec.mjs](../tests/browser/portion.spec.mjs).
