# Kaynak araştırması · 2026-11-09

## EFSA (B003b) · 9 Kasım 2026

Resmî DRV Finder İngilizce veri tablosu canlı okundu:
https://multimedia.efsa.europa.eu/drvs/assets/data/languages/en/data.json
Resmî açıklama: https://www.efsa.europa.eu/en/topics/topic/dietary-reference-values
Yeniden kullanım: https://www.efsa.europa.eu/en/legalnotice

EFSA kaynak gösterilmesi koşuluyla web sitesi içeriğinin yeniden kullanımına izin
veriyor; tekil belgelerin özel koşulları ayrıca geçerli olabilir. Bu Forge yalnız
resmî web JSON sayısal verisinin açıkça belirtilen bir alt kümesini dönüştürür;
jurnal PDF/şekil, logo veya üçüncü taraf fotoğrafı dağıtılmaz. Kaynak dosyası,
erişim anı, SHA-256 ve özgün bildirim `data/references/EFSA_SOURCE.json` ile
`EFSA_REUSE_NOTICE.txt` içinde; kod MIT etiketi bu materyali MIT yapmaz.

Tablo 578 kaynak satırından oluşuyor; sağlayıcı sürüm numarası sunmuyor.
Bu yüzden “en yeni 2017 sürümü” denmedi: 2026-11-09 tarihli SHA ile sabitlenmiş
DRV Finder görüntüsü kullanılır. Eski özet PDF de incelendi:
https://www.efsa.europa.eu/sites/default/files/assets/DRV_Summary_tables_jan_17.pdf
Dosya adı jan_17 olsa da içerik v4/Eylül 2017; sodyum/klorürü henüz devam eden
inceleme olarak gösteriyor. Bu arşiv, canlı Finder yerine üretim kaynağı sayılmadı.

Kapsam: mevcut matriks alanlarıyla biçim ve birimi eşleşen 23 bileşen, çocuk ve
yetişkin 1–99 yaş için 169 sayısal PRI/AI kaydı. Her kayıtta özgün satır no,
yaş aralığı/cinsiyet bayrağı, koşul, referans türü, özgün birim/değer, dönüşüm,
görüş yılı ve DOI tutulur. Florür mg → µg ×1000 olarak açıkça dönüştürülür.
Folat yalnız DFE alanına; E yalnız alfa-tokoferole; K yalnız K1'e bağlanır.
D2+D3 için AI'nin en düşük deri sentezi varsayımı görünür.

Yetişkin çinko için 300/600/900/1200 mg/gün fitat koşulu seçilmeden PRI yüzdesi
yok. Yetişkin kadın demirinde pre/postmenopoz yaştan çıkarılmaz; seçilen koşul
ve kaydın yaş sınırı birlikte uygulanır. Eşleşme yoksa veya birden çoksa yüzde
üretilmez; AB BRD'sine sessiz geri dönüş yapılmaz. PRI/AI türleri görünür ve
CSV'de tür, değer/birim, yıl, grup ve kaynak taşınır. Elle girilen hedefler korunur.

Kapsam dışı: bebeklik ve gebelik/emzirme; vücut ağırlığı/enerji tabanı gerektiren
protein/tiamin/niasin ve yağ/karbonhidrat RI değerleri; A vitamini RE→RAE,
L su→g su, tek bileşene EPA+DHA toplamı; SSI ve UL/AR; matrikste tanımı
olmayan iyot. Bunlar eksik veri yerine sıfır veya hedef olarak eklenmez.
Bu referanslar kişisel ihtiyaç/öneri, emilim veya sağlık kanıtı değildir.

Derleyici: `scripts/build-efsa.mjs`; `npm run data` çevrimdışı yeniden üretir.
Kaynak/bildirim özeti uyuşmazlığında kapı hata verir. Yeni bağımlılık eklenmedi.
TürKomp'un değişmemiş erişim engeline bu tur yeniden istek yapılmadı.

## TürKomp (B021)

Resmî adres: https://turkomp.gov.tr/
9 Kasım 2026 erişim denemesi zaman aşımıyla sonuçlandı. Arama, indirilebilir veri
seti için doğrulanabilir bir yeniden dağıtım lisansı sağlamadı. Bu sonuç sitenin
herkes için kapalı olduğunu veya verinin lisanssız olduğunu göstermez.

Durum: BLOCKED_SOURCE_VERIFICATION. Son deneme yalnız gün olarak kaydedildiği
için aynı değişmemiş engel en erken 11 Kasım 2026 00:00 UTC sonrasında yeniden
denenir; bu arada ilerletilebilir diğer Forge yapılır. TürKomp verisi içe aktarılmadı, USDA kaydı
Türkiye'ye özgü bir ürünmüş gibi yeniden adlandırılmadı. Sonraki adım resmî erişimi
ve çevrimdışı uygulamada yeniden dağıtım koşullarını doğrulamak; ardından hazırlama
biçimi ve 100 g yenebilir kısım temeli eşleşen kayıtları küratörlü eklemektir.

12 Kasım 2026 yeniden deneme: bu bulut ortamının ağ kuralı turkomp.gov.tr ve turkomp.tarimorman.gov.tr adreslerini reddetti (vekil CONNECT 403; sayfa okuma aracında izinli alan dışı). Site koşulları okunamadı; durum BLOCKED_ENVIRONMENT. Kullanıcı ortam ağ ayarlarında bu alanı açarsa ya da resmî koşul sayfasını sağlarsa yeniden doğrulanır. Veri içe aktarılmadı.

## Mevcut katalog

1.1.1 dağıtımı USDA SR28 tam bileşen tablosuyla yeniden üretildi. IFCT değerleri ve IFCT tabanlı tahminler NIN ürün izni doğrulanmadığı için çıkarıldı (docs/LICENSE_AUDIT.md). Kullanıcı etiket
kayıtları ayrı tutulur. Tooltiplerde veri seti/yıl ve mevcut kayıt kimliği gösterilir.
Tarifte eksik malzeme kaydı ağırlıktan silinmez; besin toplamı kısmi kapsam taşır.
Eksik girdilerden tam ölçüm izlenimi veren oran veya amino asit skoru üretilmez.

## B050 enerji modeli · 2026-11-09

Mifflin 1990 DOI 10.1093/ajcn/51.2.241 / PMID 2305711 katsayıları ve çalışma yaşları 19–78, Europe PMC resmî API yanıtıyla doğrulandı. PubMed doğrudan isteği özet yerine ara sayfa verdi; aynı engel yeniden denenmedi. API URL/erişim anı/yanıt SHA ve katsayılar `data/references/ENERGY_MODEL_SOURCE.json` içinde. Makale/özet kopyası dağıtılmaz; yalnız bibliyografik olgular ve denklem kullanılır. PAL 1.4/1.6/1.8/2.0 EFSA enerji açıklamasıyla kaynaklanır (2013, DOI 10.2903/j.efsa.2013.3005). Sonuç bireysel ölçülmüş ihtiyaç değildir. Cihaz dinlenme enerjisi girdisi ayrı kullanıcı tahmini olarak tutulur; yağ yüzdesi bu denkleme sokulmaz. Yeni gıda ölçümü veya IFCT tabanlı tahmin eklenmedi. TürKomp bekleme sınırı değişmedi.

## B254 eksik veri envanteri ve kaynaklı doldurma · 2026-11-22

### Doğrulanıp eklenen kayıtlar
- **Siyah pirinç (`siyah_pirinc`, kuru):** `USDA FoodData Central Foundation Foods` (2026-10-29, CC0, yerel `data/raw/USDA_FDC_FOUNDATION_2026-10-29.min.json.gz`), `FDC 2710825` (`ffNdb: 100349`, `Rice, black, unenriched, raw`): 23 analitik/hesaplı bileşen (enerji 370 kcal Atwater genel, protein 7,57 g, yağ 3,44 g, karbonhidrat 77,2 g, nişasta 71,4 g, lif 4,18 g, biyotin 4,88 µg, mineraller ve B vitaminleri). Tamamen verisiz form sayısı **37 → 36** oldu.
- **UK CoFID 2021 (Open Government Licence v3.0, `data/raw/CoFID_2021_SUBSET.json.gz`) 4. tur — 13 eşleme, 18 yeni hücre** (yalnız USDA'da boş olan biyotin ve iyot; aynı ad + hazırlama biçimi + su ±5 g + protein ±%25 veya ±1 g kapısıyla doğrulandı; `'Tr'` ve `'N'` hücreleri dışlandı):
  - `elma:cig` (`14-319`, biotin 1,1 µg), `domates:cig` (`13-517`, biotin 1,4 µg), `patates:cig` (`13-489`, iodine 1 µg, biotin 0,3 µg), `patates:haslanmis` (`13-490`, iodine 1 µg, biotin 0,3 µg), `sogan:cig` (`13-499`, biotin 1 µg), `kivi:cig` (`14-371`, iodine 2 µg), `kiraz:cig` (`14-382`, biotin 0,42 µg), `uzum:cig` (`14-350`, biotin 0,2 µg), `greyfurt:cig` (`14-384`, biotin 0,68 µg), `patlican:cig` (`13-161`, iodine 1 µg), `kabak:cig` (`13-627`, iodine 5 µg, biotin 3,1 µg), `yulaf:kuru` (`11-788`, biotin 19 µg), `hurma:kurutulmus` (`14-394`, iodine 17 µg, biotin 1,5 µg).

### Yeniden denetlenen dış kaynak erişimi (2026-11-22)
- **TürKomp (`https://turkomp.gov.tr/`):** 8 sn zaman aşımı (HTTP 000, erişim engelli / yanıt yok). Lisans ve yeniden dağıtım koşulları doğrulanamadığı için veri aktarılmadı.
- **USDA FDC canlı API (`DEMO_KEY`):** HTTP 429 hız sınırı; çevrimdışı doğrulanmış tam yerel arşivler (`SR28`, `Foundation 2026-10-29`, `FNDDS 2021-2023`, `CoFID 2021`) kullanıldı.
- **IFCT 2017 & Monash FODMAP:** Lisans engelli; dağıtıma eklenmedi.

### Açık kalan 36 verisiz formun durumu (sessiz aktarım yapılmadı)
- **Tür/çeşit veya işleme farkı nedeniyle mevcut yerel açık kaynaklarda tam eşleşmesi bulunmayanlar (26):** `siyez_bulguru` (FDC'de yalnız çiğ tam siyez buğdayı `2710827` var, bulgura aktarılmadı), `siyah_mercimek`, `gemlik_zeytini`, `taflan`, `gun_kurusu_kayisi` (kükürtlü kayısı aktarılmadı), `kuru_dut`, `kuru_cilek`, `kuru_ananas` (CoFID `14-396` enerji/karbonhidrat içermiyor, eksik profil eklenmedi), `kuru_kivi`, `psyllium`, `kanlica`, `yumurta_mantari`, `reishi`, `seylan_tarcini` (genel cassia/cinnamon aktarılmadı), `sumak`, `corek_otu`, `isot`, `adacayi_demleme`, `ihlamur_cayi`, `nane_cayi`, `rooibos_cayi` (kuru yaprak demlemeye aktarılmadı), `uzum_pekmezi`, `nar_eksisi`, `turk_kahvesi_sade`, `lungo`, `ristretto`.
- **Marka/formülasyon bağımlı takviye ve protein tozları (9):** `kazein`, `sigir_proteini`, `kolajen_peptit`, `bezelye_proteini`, `pirinc_proteini`, `kenevir_proteini`, `kabak_cek_proteini`, `karisik_bitkisel_protein`, `besin_mayasi_z` (marka/zenginleştirme etiketi gerekir; "Kendi besinlerim" yolu açık).
- **Lisans engelli boşluk (1):** `jaggery` (IFCT 2017 NIN yazılı izni yok).

## B258 bitkisel CoFID 2021 5. tur doğrulaması · 2026-11-22

- **UK CoFID 2021 (OGL v3.0) 5. tur — 21 yeni bitkisel eşleme, +25 yeni hücre** (`cofidFilledCells`: 178 → **203**; B191 gereği yalnız bitkisel besinler; 1:1 tür + hazırlanma biçimi + su ±5 g + protein ±%25/±1 g + yağ ±%30/±1,5 g doğrulaması; `'Tr'` ve `'N'` hariç; B157 kuru nohut Mn düşürme kuralı korundu):
  - `patates:firin` (`13-491`), `kabak:haslanmis` (`13-628`), `limon:suyu` (`14-277`), `frenk_uzumu_kirmizi:cig` (`14-249`), `kuru_uzum:kurutulmus` (`14-393`), `ispanak:haslanmis` (`13-573`), `nohut:haslanmis` (`13-662`), `misir:haslanmis` (`13-508`), `yerfistigi:cig` (`14-877`), `fistik_ezmesi:macun` (`14-892`), `soya_unu:toz` (`11-898`), `tam_bugday_unu:toz` (`11-889`), `tam_bugday_makarna:kuru` (`11-718`), `siyah_cay:demleme` (`17-165`), `elma_suyu:icecek` (`14-331`), `uzum_suyu:suyu` (`17-745`), `domates_suyu:icecek` (`13-382`), `kahve:demleme` (`17-833`), `kirmizi_sarap:icecek` (`17-752`), `beyaz_sarap:icecek` (`17-756`), `bira:icecek` (`17-749`).


## B264 kapsam denetimi ve katalog eklemeleri

23 Kasım 2026. Taban `main/2bc46d6`. Küratörlü katalog 875 besin ve 1.027 tüketim biçiminden 884 besin ve 1.042 biçime çıktı. Bileşimi tamamen boş biçimler 36’dan 35’e indi. Hazırlama biçimlerini ve kaynak kimliklerini karşılaştırdım. Önceden kayıtlı sayısal değerler değişmedi ve mevcut biçim indeksleri korundu. Eski biçimlere 85 yeni sayısal hücre eklendi. Altı SR28 kaydı Tam Katalog’dan küratörlü kataloğa taşındı. Eski `t:x` kayıtları aynı NDB numarasıyla çözülür.

### Makro, mikro ve diğer bileşenlerin kapsamı

Sayılar en az bir kayıtlı sayı bulunan tüketim biçimlerini gösterir. Kaynakta varsayılan sıfırlar bu sayılara dahildir ve arayüzde `Varsayılan 0` etiketi taşır. 248 tanımlı matriks satırına hesaplanan değerler de dahildir.

| Bileşen | Önce (1.027 biçim) | Sonra (1.042 biçim) | Kalan boşluk |
| --- | ---: | ---: | ---: |
| Enerji, protein veya yağ (her biri) | 990 | 1.006 | 36 |
| Toplam lif | 958 | 974 | 68 |
| Toplam şeker | 844 | 858 | 184 |
| Potasyum | 988 | 1.004 | 38 |
| Kolin | 763 | 772 | 270 |
| Biyotin | 157 | 161 | 881 |
| İyot | 161 | 163 | 879 |
| Molibden | 25 | 25 | 1.017 |
| Klorür | 0 | 53 | 989 |
| Histidin | 616 | 623 | 419 |
| Lizin | 623 | 630 | 412 |
| Kafein | 786 | 796 | 246 |
| Çözünür veya çözünmez lif (her biri) | 7 | 7 | 1.035 |
| Dirençli nişasta | 1 | 1 | 1.041 |
| MK-4 | 84 | 84 | 958 |

- Kalori, protein, karbonhidrat, yağ ve lif birlikte 974 biçimde bulunur. Esansiyel dokuz amino asidin tamamı 610 biçimde bulunur. Tek MK-4 değeri tüm K2 biçimlerini temsil etmez. Krom, nikel, kobalt ve partiye özgü ağır metal satırları için küratörlü katalogda sayısal değer yok.
- Klorür CoFID’nin mg/100 g inorganik tablosundan gelir. Mevcut eşlemelerde aynı yiyecek ve hazırlama biçimi aranır. Sayısal CoFID ve USDA sodyumu arasında en çok 5 mg/100 g veya %25 fark kabul edilir. Sodyumdan klorür hesaplanmaz. 52 eşlenmiş biçim ve CoFID kuru ananas profiliyle 53 değer görünür. Örnek olarak çiğ elma 44 mg ve kuru ananas hesabı 127 mg. Tarifte, günlükte ve karşılaştırmada mevcut miktar ve kısmi kapsam kuralları geçerlidir. 800 mg günlük etiket referansı AB Ek XIII’ten gelir. [CoFID 2021](https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid) · [AB 1169/2011 Ek XIII](https://eur-lex.europa.eu/eli/reg/2011/1169/oj/eng)
- Beş eşleme eklendi: çiğ portakal `14-327`, çiğ badem `14-896`, çiğ ceviz `14-879`, tuzsuz haşlanmış pırasa `13-625` ve pişmiş inci arpa `11-003`. USDA kayıtlarına yapılan CoFID dolguları 203’ten 263’e çıktı. Bunlar yeni tek-kaynaklı ananas profilinden ayrı sayılır. Kaynaktaki `Tr` (iz) ve `N` (bildirilmemiş) nümerik sıfıra dönüşmez.
- Foundation Foods enerji alanında USDA `208` için `kcal` birimi eşleştirildi. Kırmızı soğan kaydındaki 44 kcal/100 g bu alandan gelir. Var olan birim dönüşümü ve SR28 önceliği geçerlidir. [Foundation Foods yöntemleri](https://fdc.nal.usda.gov/Foundation_Foods_Documentation/)

### Eklenen besinler ve hazırlama biçimleri

Öncelik günlük sebze, baklagil ve tahıllara, sonra tüketim biçimini değiştiren konserve ve hazırlanmış ürünlere verildi. Sıra editoryaldir. TÜBER 2022 ve Sağlık Bakanlığının örnek öğünleri Türkiye bağlamına yön verdi. [TÜBER 2022](https://hsgm.saglik.gov.tr/media/attachments/2025/05/12/turkiye-beslenme-rehberi-2022.pdf) · [Sağlık Bakanlığı örnek öğünleri](https://orduism.saglik.gov.tr/TR-339805/ramazan-ayinda-beslenme-onerileri.html)

| Besin veya biçim | Kaynak kaydı |
| --- | --- |
| Çiğ kırmızı soğan | Foundation FDC 790577 |
| Konserve, süzülüp durulanmış nohut | SR28 NDB 16359 |
| Tuzsuz haşlanmış pırasa | SR28 NDB 11247 |
| Çiğ, taşta öğütülmüş tahin | SR28 NDB 12198 |
| Pişmiş glutensiz mısır makarnası | SR28 NDB 20092 |
| Kılçıklı, domates sosunda konserve sardalya (süzülmüş) | SR28 NDB 15089 |
| Süzülmüş konserve mantar | SR28 NDB 11264 |
| Tavada yağ eklenmeden hazırlanmış yumurta | FNDDS 31105010, FDC 2707156 |
| Laktozsuz inek sütü, dört yağ seçeneği | FNDDS 11114350, 11114330, 11114300, 11114320. ABD’de vitamin eklenmiş süt esaslı profiller. Ayrı laktoz miktarı bildirilmemiş |
| Şekerli kuru ananas | FNDDS 62120100, FDC 2709210. Girdiler ananas ve toz şeker |
| Yağı azaltılmış mayonez | FNDDS 83204000, FDC 2710220 |
| Nohut patlağı | Foundation FDC 2779255 |
| Şeker eklenmemiş kuru ananas | CoFID `14-396`. Taze `14-376` kaydından hesaplanmış profil |

CoFID kuru ananasta 100 g için 303 kcal, 75,7 g kullanılabilir karbonhidrat ve 8 g lif bildirir. Kullanılabilir karbonhidrat kendi alanına aktarılır. Sodyum ve iyot iz düzeyinde bildirildiğinden sayısal alanları boş kalır. CoFID çalışma kitabının ve 5.432 kayıtlık FNDDS arşivinin SHA-256 özeti, depodaki kaynak kaydıyla birebir eşleşti. CoFID alt kümesinde yalnız `14-396` satırı genişletildi. [USDA veri indirmeleri](https://fdc.nal.usda.gov/download-datasets/) · [USDA CC0](https://fdc.nal.usda.gov/api-guide/) · [CoFID açık lisansı](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/)

### Kalan boşluklar ve sıradaki araştırma

1. **Yaygın ve ürün tanımı önemli.** Gün kurusu kayısı, kuru dut ve çilek, sade Türk kahvesi, ıhlamur, nane, adaçayı ve rooibos, nar ekşisi ve üzüm pekmezi. Sade Türk kahvesinde laboratuvar çalışması kafeini mg/100 mL olarak bildiriyor. Bu konsantrasyon çalışma örneklerine özgüdür ve 100 g profiline dönüştürülmedi. FNDDS’nin Türk kahvesi satırı şeker içeriyor. [Türk kahvesi kafein çalışması](https://pmc.ncbi.nlm.nih.gov/articles/PMC11496285/)
2. **Yeni yerel hazır ürünler.** Tarhana çorbası, şalgam suyu, boza ve laktozsuz yoğurt. Tarhananın kuru ve hazırlanmış biçimlerini, şalgam suyunda tuz düzeyini, bozada ilave şekeri ayrı takip et. TürKomp’un resmî dizininde üzüm pekmezi ve kuru tarhana kayıtları bulunuyor. Kullanım sayfası doğrudan açılışta zaman aşımına uğradı. Resmî arama dizinindeki koşullar çevrimdışı yeniden dağıtım iznini doğrulamadığından veri aktarılmadı. [TürKomp veri bankası](https://turkomp.tarimorman.gov.tr/database) · [TürKomp veri kullanımı](https://turkomp.tarimorman.gov.tr/useofdata)
3. **Mevcut besinleri derinleştirme.** Önce iyot, biyotin ve molibden için aynı besin ve hazırlama biçimini aramak en çok boşluğu hedefler. Ardından lif fraksiyonları, esansiyel amino asitler, ilave şeker ve K2 biçimleri. Toplam şeker ilave şekerin yerine kullanılamaz. Ağır metal verileri eşleşen parti, birim ve analiz yöntemiyle değerlendirilir. [USDA veri türleri ve ölçüm yöntemleri](https://fdc.nal.usda.gov/data-documentation/)
4. **Ürün etiketi gerekenler.** Protein tozları ve zenginleştirilmiş besin mayası dahil dokuz tamamen boş biçimde içerik formülasyona bağlı. Cevizdeki veya bezelyedeki tam besin profili protein tozuna taşınmaz. Jaggery için IFCT yazılı dağıtım izni bekliyor.

## B266 beluga mercimeği, psyllium ve mikro besin dolgusu

23 Kasım 2026. Matvaretabellen’in 2.121 besinlik resmî API çıktısı alındı ve SHA-256 ile sabitlendi. Açık lisans CC BY 4.0. Uygulamaya yalnız iki doğrulanmış kayıt, kaynaktaki 66 sayısal hücre ve kayıt bağlantıları aktarıldı. Miktarlar yenebilir 100 g içindir. `10` (veri yok) ve `50` (analiz yapılmadan varsayılan sıfır) kaynak kodları aktarılmaz. Kalan sütunlar birim kontrolünden geçer. Kullanılabilir karbonhidrat lif dahil USDA karbonhidrat alanına aktarılmaz. [Matvaretabellen API](https://www.matvaretabellen.no/en/api/) · [Lisans ve atıf](https://www.mattilsynet.no/en/food-and-beverages/matvaretabellen/download-the-norwegian-food-composition-table)

- **Siyah beluga mercimeği, pişmemiş (`06.256`).** 100 g için 278 kcal, 22,5 g protein, 24 g lif ve 21 g su. Kaynak `616` DTU’nun baklagil bileşim araştırmasıdır. Lif satırı `420i`, Danimarka Frida veri setinden gelir. Su ve kullanılabilir karbonhidrat Matvaretabellen’in hesaplarıdır. Kaynak örneğinin nemi korunur. [Matvaretabellen kaydı](https://www.matvaretabellen.no/en/lentils-black-beluga-uncooked/)
- **Karnıyarık otu tohumu kabuğu (`05.465`).** 100 g için 78 g toplam lif. Bitki `Plantago ovata`. Lif ve temel bileşenler `400i`, İsveç Ulusal Gıda Kurumu 2021 tablosundan derlenmiştir. Çözünür ve çözünmez lif ayrı verilmediği için bölüştürülmedi. [Matvaretabellen kaydı](https://www.matvaretabellen.no/en/psyllium-husk/)
- **20 CoFID hücresi.** Çiğ çilek `14-324`, yeşil dolmalık biber `13-318`, kereviz sapı `13-636`, pancar `13-164`, kuru ve haşlanmış börülce `13-062`/`13-063`, kuru ve haşlanmış bakla `13-067`/`13-648`, kuru ve haşlanmış soya `13-115`/`13-116`, kuru maş `13-096`, kuru kırmızı fasulye `13-109` ve kuru yabani pirinç `11-872`. Sodyum uygunluğu klorür için ayrıca kontrol edildi. Toplam CoFID dolgusu 263’ten 283’e ve klorür kapsamı 53’ten 64 biçime çıktı. [CoFID 2021](https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid)

33 biçimde profil tamamen boş kaldı. Matvaretabellen’deki genel kuru kayısı satırının kükürt uygulaması belirtilmediğinden gün kurusuna aktarılmadı. Ciqual 2025’in açık lisanslı veri seti ve yayımlayıcı dosya özeti doğrulandı. Excel indirmesi HTTP 503 döndürdüğünden bu turda Ciqual değerleri aktarılmadı. Tarhana, nar ekşisi, pekmez ve demlemeler için ürün/hazırlama temeli doğrulaması sürer. [Ciqual 2025](https://doi.org/10.57745/RDMHWY)

## B267 iyot kapsamı ve sade Türk kahvesi

Sekiz biçimin iyot boşluğu Matvaretabellen ile tamamlandı. Miktarlar yenebilir 100 g içindir. Tür ve hazırlama biçimi eşleştirildi. Su, protein ve yağ bileşimi karşılaştırıldı. Bu ek kaynak yalnız iyot hücresine yazılır. Diğer USDA ve CoFID ölçümleri korunur. [Matvaretabellen API](https://www.matvaretabellen.no/en/api/) · [Lisans ve atıf](https://www.mattilsynet.no/en/food-and-beverages/matvaretabellen/download-the-norwegian-food-composition-table)

| Besin | Matvaretabellen | İyot (µg/100 g) |
|---|---|---:|
| Pancar, çiğ | `06.057` | 0,4 |
| Brokoli, çiğ | `06.748` | 0,2 |
| Dereotu, taze | `06.120` | 4 |
| Maydanoz, taze | `06.050` | 5 |
| Erik, çiğ | `06.544` | 0,5 |
| Nar, çiğ | `06.596` | 0,5 |
| Esmer pirinç, kuru | `05.021` | 2 |
| Yabani pirinç, kuru | `05.339` | 2 |

Brokoli verisi Norveç Gıda Güvenliği Kurumunun 2024 sebze analizinden (`235`), diğer yedi değer Oslo Üniversitesinin 2017–2018 iyot projesinden (`325`) gelir. Çin lahanası `06.040` alt türü *pekinensis* olduğu için pak choi’ye aktarılmadı. [Matvaretabellen kaynak listesi](https://www.matvaretabellen.no/api/en/sources.json)

- **Sade Türk kahvesi.** Bawazeer, Binsunaid, Alraqea, Al Fayez, Alhumaidan, Fallata, Aldahash ve Benajiba (2024), üç kavrumdaki Türk kahvesi örneklerinde ortalama 129,6 mg/100 mL kafein bildirdi. Yöntemde 20 g kahve ve 500 mL suyun 10 dakika kaynatılması yazıyor. Kullanıcıya ölçümün hacim kaynağı bir notta gösterilir. Hazır içeceğin kütle/hacim ilişkisi verilmediğinden 100 g tablosu ve gramla çalışan tarif/günlük toplamları bu ölçümü kullanmaz. [Frontiers in Nutrition, CC BY](https://doi.org/10.3389/fnut.2024.1407590)
- **Tarhana.** Erdoğan ve Cingöz’ün yedi kuru bölgesel tarhana örneğinde nem, kül, protein, yağ, tuz ve şeker ölçümleri var. Makalenin PDF lisansı CC BY-NC 4.0. Genel bir pişmiş çorba profili ve dağıtımla uyumlu bir kaynak henüz doğrulanmadı. Kültür ve Turizm Bakanlığının tarifi hazır kuru tarhana kullanıyor. Bu tarif tek başına bileşim ve pişme sonrası 100 g değerlerini doğrulamıyor. [Araştırma PDF’si](https://dergipark.org.tr/tr/download/article-file/4386239) · [Tarhana çorbası tarifi](https://www.ktb.gov.tr/EN-99042/tarhana-soup.html)

## B268 Ciqual 2025 kayıtları

Anses’in Ciqual 2025 İngilizce çalışma kitabı Zenodo üzerinden indirildi ve yayımlanan `a953e8c473d8cee24a32f89a48fbd54d` MD5 özetiyle doğrulandı. İçe aktarma, açık lisanslı tablonun yalnız aşağıdaki kayıt ve bileşenlerini kullanır. Kaynaktaki iz, raporlama sınırı ve sıfır olarak bildirilen değerler bu alt kümeye alınmadı. Ciqual karbonhidratı lif hariçtir. Enerji için tablonun AB 1169/2011 sütunu kullanılır. [Anses veri yayını](https://doi.org/10.57745/RDMHWY) · [İngilizce çalışma kitabı](https://doi.org/10.5281/zenodo.17550133)

| Besin | Ciqual | Örnek değerler, 100 g |
|---|---|---|
| Pirinç ve mısır makarnası, haşlanmış, tuz eklenmemiş | `9875` | 170 kcal, 3,15 g protein, 1,3 g lif |
| Kırmızı mercimek makarnası, haşlanmış, tuz eklenmemiş | `9876` | 168 kcal, 11,7 g protein, 4,9 g lif |
| Adaçayı, taze | `11069` | 34,9 kcal, 7 g lif, 107 mg klorür |
| Su kefiri, hazır | `18316` | 3,6 kcal, 0,4 g toplam şeker. Yağ `< 0,5 g` olarak verildiğinden sayısal alan boş. |
| Brokoli, çiğ | `20057` | 89 mg klorür. Diğer değerler mevcut kaynaklarından gelir. |
| Ispanak, çiğ | `20059` | 98 mg klorür. Diğer değerler mevcut kaynaklarından gelir. |

Klorür için mevcut kaydın hazırlama biçimi, su, protein, yağ ve sodyum değerleri karşılaştırıldı. Havuç ve kırmızı lahanada sodyum farkı mevcut çapraz kaynak ölçütünü aştığı için bu değerler eklenmedi. Ciqual’ın genel bitki demlemesi `18022` kaydı var, ancak adaçayı, ıhlamur, nane ve rooibos için ayrı demleme değerleri vermiyor. Kuru kayısı kaynak satırlarında kükürt uygulaması belirtilmiyor. Nar ekşisiyle kamış melası ayrı ürünlerdir. Bu kayıtlar açık veri boşluğu olarak duruyor. [Ciqual yöntem belgesi](https://ciqual.anses.fr/cms/sites/default/files/inline-files/Table%20Ciqual%202025%20doc%20ENG_2025_11_19.pdf)

## B269 gün kurusu kayısı ölçümü

Smanalieva ve arkadaşlarının CC BY 4.0 makalesinde `KUus-tr` numunesi Türkiye kökenli, çekirdeği çıkarılmış, kükürtsüz ve güneşte kurutulmuş bir paketli kayısıdır. Almanya’daki perakende satıştan alınan numuneye paketleme öncesi yıkama ve kontrollü ek kurutma uygulanmış. Yayımlanan ortalamalar bu örneğe aittir. [Makale](https://doi.org/10.1155/ijfo/7273055)

- **Tablo 2.** Satıldığı ağırlıkla 100 g için 22,31 g su, 2,44 g protein, 0,66 g yağ, 2,55 g kül, 10,10 g glikoz, 6,89 g fruktoz ve 16,07 g sakkaroz. Ham lif, toplam diyet lifi alanına yazılmaz. Sorbitol çalışmada ayrı ölçüldü. Katalogda ayrı bir sorbitol alanı bulunmuyor.
- **Tablo 3.** Ayrı tanımlanmış 12 amino asidin bildirilen g/100 g değerleri mg/100 g birimine çevrildi. Saptanmayan, ayrı ölçülmeyen ve çalışmada aykırı olarak tanımlanan valin sayısal profile alınmadı. Birleşik aspartat/asparajin ve glutamat/glutamin ayrı ayrı yazılmadı. Eksik esansiyel veri nedeniyle tam amino asit skoru gösterilemez.
- **Tablo 4 ve Şekil 1.** Sekiz mineral ve C vitamini eklendi. 100 g için potasyum 693,79 mg, kalsiyum 54,77 mg ve C vitamini 1,6 mg. Enerji, toplam karbonhidrat, toplam şeker ve toplam diyet lifi alanları boş kalır. Tarifler ölçümü bulunan bileşenleri toplar ve eksik enerji kapsamını gösterir.

33 tamamen boş biçimden biri kısmi profille dolduruldu. Kayısı araştırması genel kuru dut, kuru çilek veya kuru kivi ölçümü sağlamaz. [Makale tabloları](https://pmc.ncbi.nlm.nih.gov/articles/PMC13483295/)

## B272 katalogda eksik bileşenlerin taranması

28 Kasım 2026. Başlangıç `main/6a07e02`. 888 küratörlü besinin 1.046 tüketim biçimi ve Tam Katalog’daki 8.032 SR28 kaydı, matriksin 248 bileşen satırına göre tarandı. `node scripts/report-data-gaps.mjs` biçim başına eksik alanları CSV olarak verir. `--extended` Tam Katalog’u seçer, `--summary` bileşen başına toplamlar ile hesaplanan değerleri, tarif tahminlerini ve varsayılan sıfırları ayrı sayar.

Küratörlü katalogda 70 biçime 135 kaynaklı hücre eklendi. Başlangıç kayıtları besin kimliği ve biçim indeksi üzerinden karşılaştırıldı. Var olan sayısal değerler ve kaynak etiketleri birebir eşleşti. Tamamen boş biçimler 32’den 25’e indi. Tam Katalog’un SR28 kayıtları aynı arşivden üretilir.

| Bileşen | Eksik biçim önce | Eksik biçim sonra |
| --- | ---: | ---: |
| Enerji | 34 | 31 |
| Protein | 33 | 29 |
| Yağ | 35 | 31 |
| Kullanılabilir karbonhidrat | 66 | 64 |
| Toplam diyet lifi | 67 | 65 |
| Toplam şeker | 183 | 182 |
| Biyotin | 879 | 872 |
| İyot | 870 | 827 |
| Klorür | 979 | 967 |
| Molibden | 1.021 | 1.007 |
| K2 | 1.046 | 1.041 |
| Kafein | 250 | 248 |

- **DTU Frida 5.5.** 24 eşlemede 32 hücre. Gıda, yenebilir kısım ve hazırlama biçimi karşılaştırıldı. Su, protein ve yağ toleransları uygulandı. Klorür için sodyum da karşılaştırıldı. Normalleştirilmiş tabloda birim, analiz adedi ve dayanak kayıtları tutulur. Örneğin kuru nohutta 190 µg molibden ve 21,35 µg biyotin bulunur. Çiğ brokoliye 7,35 µg biyotin, bütün kuru susama 140,5 µg molibden eklendi. Miktarlar 100 g içindir. [Frida 5.5 çalışma kitabı ve CC BY 4.0](https://doi.org/10.11583/DTU.29500682) · [İçe aktarılan satırlar](../data/raw/FRIDA_55_SUBSET.json)
- **Anses–Ciqual 2025.** 40 eşlemede 49 yeni hücre. Çiğ marulda 48 mg klorür ve 1,25 µg iyot, kuru bulgurda 2,7 µg iyot, çiğ yumurtada 5,6 µg K2 eklendi. Ciqual’ın K2 sütunu MK-4 alanına aktarılmadı. Uyum kontrolü su, protein ve yağda sırasıyla 3 g, 1 g ve 1 g sınırları kullanır. Klorür için sodyum uyumu da aranır. [Çalışma kitabı](https://doi.org/10.5281/zenodo.17550133) · [Kayıtlar](../data/raw/CIQUAL_2025_SUBSET.json)
- **Üzüm pekmezi.** PT8, Karaman üzümleriyle üç üretim gününün ürünü. Tablo 2–4’ten aktarım, örneğin 100 g’da 43,84 g bildirilen toplam şeker ve 2,368 mg C vitamini. Yağ, protein ve enerji tabloya eklenmedi. Ayrı amino asit analizi serbest amino asitleri inceliyor. [Dilek ve ark., 2025, CC BY 4.0](https://doi.org/10.1002/fsn3.70662)
- **Kanlıca ve sumak.** Çiğ kanlıca şapkasında 38 kcal, 2,35 g protein ve 1,04 g yağ. Sumak, Sicilya’da toplanan kurutulmuş ve öğütülmüş meyveden 3,47 g protein ve 9,56 g yağ. Ham lif toplam diyet lifi satırına taşınmadı. [Pogoń ve ark., 2013, CC BY 3.0](https://doi.org/10.3390/foods2020238) · [Lo Vecchio ve ark., 2022, CC BY 4.0](https://doi.org/10.3390/foods11040538)
- **Ristretto ve lungo.** Çalışmanın 15 deneyindeki ortalama kafein kütlesi, 20 g ristretto için 130 mg, 60 g lungo için 204 mg. 100 g içecek cinsinden 650 ve 340 mg olarak kaydedildi. Hacimden kütleye geçiş varsayımı kullanılmadı. Çekirdek ve çekim şartları bu örnekleri sınırlar. [Schmieder ve ark., 2023, Tablo 2, CC BY 4.0](https://doi.org/10.3390/foods12152871)
- **Seylan tarçını ve çörek otu.** Öğütülmüş kuru kabuk ve tohum için Tablo 2–3’teki makro ve beş mineral seçildi. Lif AOAC 991.43 ile ölçülmüş, enerji yazarların Atwater hesabı. Lif hariç karbonhidrat kendi alanına aktarıldı. [Al Dhaheri ve ark., 2023, CC BY 4.0](https://doi.org/10.1017/jns.2023.52)

### Açık kalan 25 biçim

- **Belirli besin ve işleme biçimi.** Gemlik zeytini, taflan, kuru dut, kuru çilek, kuru kivi, siyez bulguru, yumurta mantarı, reishi, isot, adaçayı demlemesi, ıhlamur, nane çayı, rooibos ve nar ekşisi. Gemlik çalışması salamura örneğini kapsıyor ve tablo bazı değerleri yağ yüzdesi veya kuru madde olarak veriyor. Taflan çalışmasında yayıncının lisansı CC BY-NC. Kuru dut ve çilek araştırmalarında ticari yeniden kullanımı kısıtlayan lisanslar ya da son ürünün 100 g’ına doğrudan çevrilemeyen kütle, kuru madde veya analiz çözeltisi birimleri görüldü. Genel bitki demlemesi tek tek türlerin miktarı sayılmadı. Nar ekşisi ile nar pekmezi ayrı ürün tanımları olarak kaldı. [Gemlik](https://doi.org/10.5650/jos.ess23057) · [Taflan lisansı](https://dergipark.org.tr/en/pub/kvj/page/19905) · [Kuru dut](https://doi.org/10.1038/s41598-025-08455-8) · [Kuru çilek](https://doi.org/10.1007/s11694-025-03430-3) · [Nar ekşisi](https://doi.org/10.3153/FH20019)
- **Ürün etiketi.** Misel kazein, sığır proteini, kolajen peptidi, bezelye/pirinç/kenevir/kabak çekirdeği proteinleri, bitkisel karışım ve zenginleştirme düzeyine göre değişen besin mayası. Formülasyona bağlı değerler ürünün kendi etiketiyle eklenebilir.
- **Ağırlık temeli ve lisans.** Sade Türk kahvesinde doğrulanan çalışma hacim üzerinden raporlanıyor. Jaggery için IFCT’nin ürün içinde dağıtım izni doğrulanmadı.

Bu sayım tablodaki veri bulunurluğunu ölçer. Bir hücrenin boş olması bileşenin o besinde bulunduğunu ya da ölçümün her besin için yapılması gerektiğini göstermez. Parti bazlı bulaşanlar ve tespit sınırının altındaki değerler genel profilin sıfırı sayılmaz.

## B273 kurutulmuş reishi ölçümü

Yu ve ark. Tablo 1, 6. satırdaki kurutulmuş *Ganoderma lucidum* örneğini 100 g başına raporladı. Kataloğa su 15,51 g, kül 3,85 g, protein 9,31 g, yağ 0,59 g, toplam diyet lifi 70,2 g ve lif hariç karbonhidrat 0,54 g eklendi. Yazarların hesapladığı 751 kJ enerji 179,49 kcal olarak da gösterilir. Kaynak çalışmada kullanılan kurutulmuş örneğe aittir. Çay ve ekstre için ayrı analiz gerekir. [Yu ve ark., 2020, CC BY 4.0](https://doi.org/10.1155/2020/8821315)

B272 ile birlikte 71 biçime 143 sayısal alan eklendi. B273 sonunda tamamen boş biçim sayısı 24'tü.

## B274 rooibos ve nane demlemesindeki mineraller

Max Rubner-Institut BLS 4.0 veri tabanındaki `N601000` (rooibos) ve `N721000` (biber nanesi) için 100 g hazır demlemede analizle bulunan sekizer mineral alındı. Rooibos kaydı 1,81 mg potasyum ve 5 mg kalsiyum bildiriyor. Nane çayı kaydı 14,4 mg potasyum ve 7,4 mg kalsiyum bildiriyor. Kaynaktaki manganez µg'dan mg'a çevrildi. İzler, varsayılan veya hesaplanan sıfırlar ve miktarı bilinmeyen alanlar boş bırakıldı. İyodür için ayrı ölçüm var. Toplam iyot satırı için toplamı bildiren bir ölçüm gerekir. [BLS 4.0, CC BY 4.0](https://doi.org/10.25826/Data20251217-134202-0) · [N601000](https://www.blsdb.de/food?foodId=38706) · [N721000](https://www.blsdb.de/food?foodId=39031)

B272–B274 toplamı 73 tüketim biçiminde 159 sayısal alan. 22 biçim tamamen boş. B272 listesindeki reishi, nane ve rooibos dışında kalan gerekçeler geçerlidir. Ihlamur ve adaçayı için incelenen demleme çalışması değerleri 200 mL başına bildirir. BLS kuru çilek verileri ölçeklendirme yöntemiyle tahmin edilmiştir. [Bitki çayı çalışması](https://dergipark.org.tr/en/pub/ngumuh/article/525995) · [BLS kuru çilek kaydı](https://www.blsdb.de/food?foodId=39748)

## B275 kalan 22 biçimin kaynakları

- 17 biçimde markası belirtilen ürün etiketi. Kuru beyaz dut, dondurularak kurutulmuş çilek, şekersiz kuru kivi, jaggery, ek vitamin içermeyen besin mayası, sekiz protein tozu, siyez bulguru, yağlı salamura Gemlik zeytini, isot ve saf nar ekşisi. Sadece sayısal ve pozitif etiket beyanları alındı. Gram porsiyonları 100 g'a ölçeklendi. Gemlik etiketindeki 5,5 g tuz, 2.200 mg sodyum eşdeğerine çevrildi. İsot için yağ, protein ve lif beyanı alındı. Karbonhidratın lif temeli ve enerji birimi açık olmadığı için bu iki alan aktarılmadı. Bitkisel protein karışımı Natural Factors'ın arşiv etiketidir. [Etiket kimlikleri, marka, porsiyon ve değerler](../data/raw/LABEL_PROFILES_2026.json) · [USDA](https://fdc.nal.usda.gov/api-guide/) · [NIH DSLD](https://dsld.od.nih.gov/api-guide)
- Çiğ yumurta mantarında CREA `006020` satırından su, protein, yağ, üç mineral ve dört vitaminin analitik değerleri seçildi. Kaynağın tahmini enerji, lif ve şeker alanları boş bırakıldı. Sakarya karayemiş `54KY-06` örneğinde protein 2,31 g, kuru maddeden hesaplanan su 74,51 g. Miktarlar 100 g taze örnek içindir. [CREA ve yeniden kullanım koşulu](https://www.alimentinutrizione.it/tabelle-nutrizionali/006020) · [Karayemiş, Tablo 2](https://dergipark.org.tr/en/pub/bahce/article/500071)
- Üç içeceğin 100 mL başına kayıtları, hacim temeliyle besin ayrıntısında ve CSV'de görünür. Adaçayında S3 örneğinin C vitamini 0,665 mg. Ihlamurda dört mineralin ortancası, örneğin çinko 0,0055 mg. Sade Türk kahvesinde önceki kaynak notundaki 129,6 mg kafein artık sayısal satırdır. Bu ölçümler gram temelli tarif ve günlük hesaplarına katılmaz. [Adaçayı](https://doi.org/10.1590/1413-7054202044023220) · [Ihlamur](https://doi.org/10.3390/environments11120274) · [Sade Türk kahvesi](https://doi.org/10.3389/fnut.2024.1407590)

22 biçime 123 gram temelli alan ve 6 hacim temelli alan kaydedildi. Tamamen verisiz biçim kalmadı. Hacimle verisi olan üç biçim için gram başına miktarlar ayrı bir boşluk olarak görülebilir. Etiket ve çalışma kapsamı dışındaki bileşenlerin kayıtları da boş kalır.

## B276 enerji ve lif taraması

1.046 katalog biçiminin 14'ünde enerji, 54'ünde toplam diyet lifi eksikti. Çiğ siyah Frenk üzümüne `13007` satırından 100 g başına 7,13 g lif eklendi. Su, protein ve yağ eşleştirme kapılarından geçti. Lif alanının kaynağı Ciqual, diğer kaynaklı alanlar önceki değerlerini korur. Geriye gram başına enerji için 14, lif için 53 boş alan kalır. Biçim düzeyinde sonuçlar `node scripts/report-data-gaps.mjs` ile üretilebilir. [Anses–Ciqual 2025](https://doi.org/10.57745/RDMHWY)

## B277 K2, mikro besinler ve amino asitler

- Ciqual toplam K2 (µg/100 g) sade yoğurt veya fermente süt 0,68, yağsız 0,10, Emmental 5,23, Edam 47,5, inek sütünden feta tipi beyaz peynir 15,6 ve mozzarella 3,6. İnek sütünden mozzarella %62,7 su içerir. ABD kaydında su %50,01'dir. Her profil kendi makroları, K2'si ve kaynak kimliğiyle kalır. Ciqual toplamı MK-4 satırını doldurmaz. Tempeh `20917` için 6,2 g lif var. Pişirme yöntemi belirtilmeyen bu örnek, USDA'nın pişmiş ve çiğ biçimlerinden ayrı tutuldu. [Ciqual 2025 çalışma kitabı](https://doi.org/10.5281/zenodo.17550133)
- Frida `1815` haşlanmış beyaz fasulye için 5,43 µg biotin ve 17 µg molibden. `34` çiğ uskumru için 5,4 µg biotin ve 20 µg iyot. `72` çiğ morina için 1,1 µg biotin ve 252,84375 µg iyot. `1121` yağda sardalya için 25 µg iyot. Tümü 100 g başına. Kırmızı kidney fasulyesinin su karşılaştırması kabul aralığını aştı. [DTU Frida 5.5, CC BY 4.0](https://doi.org/10.11583/DTU.29500682)
- NOW Sports saf bezelye proteini izolatı, 33 g başına üreticinin verdiği 18 pozitif amino asit değeriyle genişletildi. Örnek değerler lizin 1.798 mg ve lösin 2.009 mg. USDA pişmiş tempeh kaydında dokuz amino asit de boş. Çiğ tempehin ve farklı protein tozlarının değerleri o kayda aktarılmadı. [Üreticinin amino asit tablosu](https://www.nowfoods.com/products/sports-nutrition/pea-protein-unflavored-powder) · [USDA pişmiş tempeh](https://fdc.nal.usda.gov/food-details/172467/nutrients)

## B278 Türkiye kataloğu ve kalan boşluklar

- Knorr paket talimatına göre hazırlanmış tarhana ve yayla çorbalarında sırasıyla 16 ve 25 kcal/100 g. Tarif ve pişirme sonu ağırlığı kaynağa uymayan ev yapımı çeşitleri bu değerleri kullanmaz. Migros Ev Lezzetleri dana etli karnıyarık 91 kcal ve 3,8 g lif/100 g. [Tarhana](https://www.knorr.com/tr/p/ehriyeli-tavuk-corbas.html/08690637812316) · [Yayla](https://www.knorr.com/tr/p/yayla-corbasi-tarifi.html/08690637864728) · [Karnıyarık](https://www.migros.com.tr/migros-ev-lezzetleri-karniyarik-250-g-p-122112b)
- Vefa bozası 90 kcal/100 g. Perakendecinin genel g/mL başlığındaki değerlerin gram temeli, aynı marka ve bileşimi bildiren tezde doğrulandı. Doğanay acısız şalgam 4 kcal ve 1,5 g tuz/100 mL. Yoğunluk bildirilmediği için şalgamın etiketi hacimle görünür ve gram temelli toplam katkısı eksik işaretlenir. [Vefa etiketi](https://www.migros.com.tr/vefa-bozasi-pratik-sise-1-l-p-7b2c6b) · [KMÜ tezi, bölüm 3.1](https://earsiv.kmu.edu.tr/bitstreams/f845111b-de11-4c80-a091-78cefeb7aea5/download) · [Doğanay etiketi](https://www.doganaygida.com.tr/urunler/detay/acisiz-salgam-1l-cam)
- Pınar ve Sütaş süzme yoğurtlar %2 ve %5,5 yağlı etiket biçimleridir. Önceki USDA tam yağlı ve yağsız yoğurt biçimleri kendi kayıtlarıyla kalır. NOW Sports whey izolatının 28 g porsiyonunda 24 g protein ve 2.495 mg lösin beyan edilir. Dokuz esansiyel amino asit profilin örnek değerleridir. [Pınar](https://www.pinar.com.tr/urunler/detay/Suzme-Yogurt/2765/3116/0) · [Sütaş](https://www.sutas.com.tr/sutas-suzme-yogurt-750-g) · [NOW Sports whey izolat](https://www.nowfoods.com/products/sports-nutrition/whey-protein-isolate-unflavored-powder)
- Dovido gün kurusu kayısısı 280 kcal ve 8,4 g lif/100 g. Koska üzüm pekmezi 280 kcal/100 g. Bu değerler önceki araştırma örneklerinin üzerine yazılmadı. Çiğ mercimek filizine `20521` Ciqual satırından 3,1 g lif/100 g eklendi. [Dovido](https://dovido.com.tr/urunler/kuru-meyve-serisi/gun-kurusu-kayisi) · [Koska](https://www.migros.com.tr/koska-uzum-pekmezi-cam-kavanoz-800-g-p-6c1be5) · [Ciqual çalışma kitabı](https://doi.org/10.5281/zenodo.17550133)

| Bileşen | Beta 80 · 1.046 biçimde mevcut | Beta 83 · 1.063 biçimde mevcut |
|---|---:|---:|
| Enerji | 1.032 | 1.048 |
| Protein | 1.036 | 1.051 |
| Toplam diyet lifi | 992 | 998 |
| Toplam K2 | 5 | 11 |
| İyot | 219 | 228 |
| Biotin | 174 | 177 |
| Klorür | 79 | 84 |
| Molibden | 39 | 40 |

Katalogda 899 besin ve 1.063 biçim var. Eski biçimlerde 27 alan, yeni biçimlerde 311 gram temelli ve altı hacim temelli alan eklendi. Biçim sırası ve mevcut sayısal değerler ile değerlerin kaynak etiketleri korundu. 100 g'da en az 5 g protein içeren 520 biçimin 174'ünde en az bir esansiyel amino asit açık. Eski biçimler içinde bu sayı 168'den 167'ye düştü.

| Gram başına enerji eksikliği | Biçimler ve gerekçe |
|---|---|
| Hacim kaydı var | Adaçayı, ıhlamur, sade Türk kahvesi ve şalgam. Gram eşdeğeri için özgül yoğunluk gerekli. |
| Kaynakta ayrı ölçüm veya tutarlı beyan gerekli | Karayemiş, yumurta mantarı, sumak, isot, demleme nane ve rooibos, lungo, ristretto, kreatin. BLS demlemelerinde hesaplanan sıfırlar ve CREA tahmini alanları ölçüm olarak kullanılmadı. İncelenen sumak etiketlerinde lif, tuz veya enerji verileri uyuşmadı. Çek veri tabanının yeniden dağıtım koşulları, ayrı veri aktarımına açık izin vermiyor. |
| Aynı besinde enerji içeren başka biçim var | Gün kurusu kayısı araştırma örneği ve PT8 pekmez çalışması kendi ölçümleriyle korundu. Dovido ve Koska etiket biçimlerinde enerji bulunur. |

Toplam diyet lifi için 65 gram temelli boşluk kalır. Başlıca gruplar taze ve kuru meyveler, filizler, mantarlar, hazır yemekler, içecekler ve takviyelerdir. Kaynakta boş, iz veya miktarı belirsiz alanlara sıfır atanmadı. Tam biçim ve bileşen listesi `node scripts/report-data-gaps.mjs`, ayrı USDA kataloğu ise `node scripts/report-data-gaps.mjs --extended` ile çıkarılabilir. [Çek veri tabanı koşulları](https://www.nutridatabaze.cz/licencni-podminky-a-zpracovani-osobnich-udaju/)

## B279 kaynak tahminleri ve yeni ölçümler

- Çiğ yumurta mantarının CREA `006020` kaydında 100 g yenebilir kısım için 23 kcal, 95 kJ, 3 g lif, 1,6 g kullanılabilir karbonhidrat ve 1,6 g şeker bulunuyor. CREA bu beş satırı imputation olarak işaretlediği için uygulama «Kaynak tahmini» etiketini kullanır. Ölçülmüş protein, yağ ve mineral satırları kendi kaynak türlerini korur. [CREA 006020](https://www.alimentinutrizione.it/tabelle-nutrizionali/006020)
- Altın çilek `GOLDENBERRY-PT` taze meyvede çanak yaprak ayrıldıktan sonra 100 g yenebilir kısmı bildirir. Toplam diyet lifi 5,16 g, C vitamini 32 mg. 67,8 kcal ve 11,9 g kullanılabilir karbonhidrat yayıncı hesabı olarak etiketlendi. Tablodaki C18:1 n-9 cis oleik asit değeri 43,3 mg, C18:2 n-6 cis linoleik asit 274 mg. Yağ asitlerinin mutlak miktarları ölçülen oranlardan 0,8 katsayısıyla hesaplanmıştır. E vitamini satırında yalnız 0,579 mg alfa-tokoferol kullanıldı. [Añibarro-Ortega ve ark., Tablo 1–4](https://doi.org/10.3390/plants14030327)
- Japonya MEXT `04063` tempeh kaydı 100 g yenebilir kısımda 15,8 g protein, 10,2 g lif, 20 µg biyotin ve 76 µg molibden bildirir. Parantezli amino asit değerleri yayıncı tahminidir. Örneğin lizin 710 mg, triptofan 150 mg. Son pişirme biçimi belirsiz olduğu için ayrı tüketim biçimi kullanıldı. USDA `16174` pişmiş tempeh satırının amino asitleri açık kalır. USDA `15151` suda pişmiş karışık tür karides için ayrı kaynak profili, dokuz esansiyel amino asit ve kendi sodyum değerini içerir. [MEXT ölçümleri](https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=4_04063_7&MODE=0) · [MEXT amino asitleri](https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=4_04063_7&MODE=1) · [MEXT lisansı](https://www.mext.go.jp/en/other/title01/detail01/1375290.htm) · [USDA SR28](https://www.ars.usda.gov/ARSUserFiles/80400535/Data/SR/SR28/reports/sr28fg15.pdf)
- Tuz ve bitkisel yağ içeren Müsan isotun etiketi 363,1 kcal ve 5,9 g tuz/100 g bildirir. Spicelith kaydının enerji alanı boş kalır. İncelenen tane sumak etiketinde karbonhidrat ile lifin temeli tutarlı doğrulanamadı ve kurutulmuş öğütülmüş araştırma örneğine aktarım yapılmadı. [Müsan etiketi](https://www.migros.com.tr/musan-aci-isot-biber-175-g-pet-p-5bc11c) · [2n14 tane sumak etiketi](https://www.2n14.com/glutensiz-tane-sumak.html)

Beta 83’e göre dört yeni biçim ve 204 sayısal alan eklendi. Bunların 43’ü kaynak tahmini. Önceki biçim sırası, sayısal değerler ve kaynak etiketleri eşleşti. 1.067 biçimde gram başına enerji 1.053, lif 1.002 biçimde var. 14 enerji ve 65 lif alanı açık. En az 5 g protein/100 g içeren 523 biçimin 175’inde en az bir esansiyel amino asit eksik. Dört içecek kaydının verileri yalnız hacim temelinde gösterilir. [Biçim bazında envanter](../scripts/report-data-gaps.mjs)

## B280 okara, bezelye sürgünü, kuru longan ve yulaf

- Japonya MEXT `04051` taze soya posasında 100 g başına 11,5 g lif, 6,1 g protein ve dokuz esansiyel amino asidin değerlerini bildirir. Lösin 490 mg, triptofan 83 mg. `04089` kurutulmuş soya posasında 43,6 g lif ve 23,1 g protein var. Kuru biçimin amino asitleri tabloda parantezli tahminlerdir. Örneğin triptofan 310 mg/100 g. [Taze okara bileşimi](https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=4_04051_7&MODE=0) · [Taze amino asitler](https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=4_04051_7&MODE=1) · [Kuru okara bileşimi](https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=4_04089_7&MODE=0) · [Kuru amino asitler](https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=4_04089_7&MODE=1)
- Bezelyenin yeşil sürgünü `06329`, 100 g yenebilir kısımda 2,2 g lif ve 43 mg C vitamini içerir. USDA kayıtları filizlenmiş bezelye tanelerini tanımlar. Kuru longan `07147`, yenebilir ette 2,8 g lif ve 1.000 mg potasyum bildirir. MEXT tablosu %60 atık oranını ayrı sütunda verir. Besin değerleri yenebilir kısım için verildiğinden tekrar atık indirimi uygulanmaz. [Bezelye sürgünü](https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=6_06329_7&MODE=0) · [Kuru longan](https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=7_07147_7&MODE=0) · [MEXT kullanım koşulları](https://www.mext.go.jp/en/other/title01/detail01/1375290.htm)
- Bob’s Red Mill çelik kesim yulaf etiketinde 44 g kuru ürün için 170 kcal ve 5 g lif beyanı var. 100 g başına lif yaklaşık 11,36 g. USDA Foundation biçimi kendi sayılarıyla korunur. [Üretici etiketi](https://www.bobsredmill.com/product/steel-cut-oats)
- BLS 4.0 `N601000` ile `N721000` demlemelerinde enerji sıfırı, iz veya sıfır varsayımlarına dayanan bir formül çıktısı. `G460100` ve `G212100` lif satırları aktarılmış değer olarak işaretli. Karayemiş çalışmasının lif yöntemi kurutulmuş meyve örneğini kullanıyor ve yayının lisansı ticari olmayan kullanımla sınırlı. Bu değerler taze karayemişe, ham semizotuna, ham amarant yaprağına veya demlemelerin eksik enerji satırlarına aktarılmadı. [BLS 4.0 ve yöntemler](https://doi.org/10.25826/Data20251217-134202-0) · [Karayemiş, yöntem ve Tablo 2](https://doi.org/10.30607/kvj.1444416)

899 besinde 1.072 biçim var. Beş yeni biçime 142 sayısal alan eklendi. Bunların 30’u kaynak hesabı veya tahmini. Önceki biçimlerin sayısal değerleri, kaynak etiketleri ve dizinleri aynı. Gram başına enerji verisi bulunan biçim sayısı 1.053’ten 1.058’e, lif verisi bulunan biçim sayısı 1.002’den 1.007’ye çıktı. Mevcut 14 enerji ve 65 lif boşluğu için uyumlu özgün kayıt gerekir. [Biçim bazında envanter](../scripts/report-data-gaps.mjs)

## B284 balık, peynir, işlenmiş et ve amino asitler

- Ciqual 2025’te çipura *Sparus aurata* adıyla çiftlik çiğ `26088`, yabani çiğ `26080` ve fırında `27031` olarak ayrı kayıtlı. İyot sırasıyla 5 ve 40 µg/100 g. Fırınlanmış örnekteki «<20» ölçüm sınırı olarak bırakıldı. Palamut `26101` türü *Sarda sarda*, taze sardalya `26065`, porçini *Boletus edulis* `20160` olarak eşlendi. Katı haşlanmış `22010` ve poşe `22011` yumurtanın iyodu 49,7 ve 52 µg/100 g. Balık ve yumurta örneklerinde toplam lif için tablonun bildirdiği sayısal sıfır aktarıldı. [Anses–Ciqual İngilizce çalışma kitabı](https://doi.org/10.5281/zenodo.17550133)
- MEXT `16035` kuru matcha tozuna, `04057` soya izolatına, `04058` kuru soya kıymasına ait. 100 g başına lösin 2.100, 7.000 ve 5.200 mg. Kuru soya kıymasında parantezle verilen amino asitler ile üç kaynaktaki hesaplanan enerji ve toplam karbonhidrat «Kaynak tahmini» olarak etiketlendi. Matcha tozu demlenmiş yeşil çaydan ayrı. [Matcha amino asitleri](https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=16_16035_7&MODE=1) · [Soya izolatı amino asitleri](https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=4_04057_7&MODE=1) · [Kuru soya kıyması amino asitleri](https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=4_04058_7&MODE=1)
- Peynir ve işlenmiş et ürünlerinin beyanları 100 g satış biçimine ait. Pınar taze kaşar 785 mg, Sütaş eski kaşar 750 mg, Muratbey lor 700 mg kalsiyum bildiriyor. SEK salep etiketi 100 mL başına 84 kcal ve 3 g protein bildiriyor. Salep hacim kaydı olarak ayrıntıda ve CSV’de gösteriliyor. [Taze kaşar](https://www.pinar.com.tr/urunler/detay-sut/Pinar-Taze-Kasar/3699/138/0) · [Eski kaşar](https://www.sutas.com.tr/sutas-eski-kasar-350-g) · [Lor](https://www.muratbey.com.tr/urunler/lor-500-gr) · [Sucuk](https://www.pinar.com.tr/urunler/detay/Sucuk/627/176/0) · [Pastırma](https://www.apikoglu.com.tr/dana-pastirma-90-gr) · [Salep](https://www.ozdilekteyim.com/market/sek-salep-1-l)

917 besin ve 1.096 biçim. 17 yeni biçimde 422 gram temelli ve 8 hacim temelli veri alanı eklendi. 27 alan kaynak hesabı veya tahmini. Önceki 1.079 biçimin kayıtları birebir eşleşti. Hacim verili beş biçim ayrı sayıldığında, gram başına enerji 1.081/1.091 ve toplam lif 1.025/1.091 biçimde bulunuyor. İyot 237/1.091, toplam K2 12/1.091 biçimde bulunuyor. [Kategori ve bileşen envanteri](../scripts/report-data-gaps.mjs)

Gram başına eksik 10 enerji alanı taze karayemiş, araştırma örneği gün kurusu kayısı ve üzüm pekmezi, kuru sumak, Spicelith isot, nane ve rooibos demlemeleri, lungo, ristretto ve kreatinde. Gün kurusu, üzüm pekmezi ve isotun diğer kaynak biçimlerinde enerji mevcut. Baldo ve Osmancık için incelenen ürün tabloları kuru madde bazında değer veriyor. Bu değerleri satıldığı haliyle 100 g pirince uygulamak için nem veya etiket temeli teyidi gerekli. Kayseri mantısı ve yerel hamur işlerinde bitmiş ürünün miktarı ve kaynakla eşleşen tarif gerekiyor. [Baldo etiketi](https://durubulgur.com/tr/marka/baldo-pirinc) · [Osmancık etiketi](https://durubulgur.com/tr/marka/osmancik-pilavlik-pirinc)

## B285 pirinç, bazlama, mantı, poğaça ve pizza

- Yayla’nın 1 kg’lık Gönen Baldo ve Osmancık paketleri için tedarikçinin perakendeciye verdiği kuru ürün etiketleri kullanıldı. Her ikisi 341 kcal/100 g bildiriyor. Osmancık etiketi ayrıca 3,5 g lif ve 113 mg fosfor bildiriyor. Baldo için bu iki alan açık kaldı. [Baldo 1 kg](https://www.migros.com.tr/yayla-baldo-pirinc-1-kg-gonen-bolgesi-mahsulu-p-f7441) · [Osmancık 1 kg](https://www.migros.com.tr/yayla-osmancik-bolgesi-mahsulu-yerli-pirinc-1-kg-p-f69ab)
- Hamurdan tam buğdaylı bazlama 100 g başına 221 kcal, 10,74 g protein ve 6,2 g lif bildiriyor. Etiket bu markanın tam buğdaylı bazlamasına ait. [Hamurdan 6 × 60 g](https://www.migros.com.tr/hamurdan-tam-bugday-unlu-bazlama-6-x-60-g-p-4d14e2)
- SuperFresh Kayseri mantısı, sade poğaça ve margarita pizza etiketleri dondurulmuş satış biçiminde gösteriliyor. Enerji sırasıyla 263, 416 ve 236 kcal/100 g. Mantı etiketi yoğurt, sos veya pişmiş ağırlık bilgisi içermiyor. Pizza için 395 g ambalajın değerleri kullanıldı. Perakendecinin tablosundaki varsayılan sıfır görünen alanlar açık kaldı. [Kayseri mantısı 480 g](https://www.migros.com.tr/superfresh-kayseri-mantisi-480-g-p-10be218) · [Poğaça 420 g](https://www.migros.com.tr/superfresh-724-firindan-sade-pogaca-420-g-p-10be1f4) · [Margarita pizza 395 g](https://www.migros.com.tr/superfresh-pizza-margarita-super-boy-395-g-p-10be10b)

6 yeni besin ve 51 gram temelli değer eklendi. Katalog 923 besin, 1.102 biçim. Tam Katalog 8.024 ayrı kayıt içerir. Gram temelli 1.097 biçimde 1.087 enerji, 1.027 lif, 237 iyot ve 12 toplam K2 değeri var. Böylece 10 enerji ve 70 lif alanı açık. Beş biçimin hacim verileri kendi bölümünde sayılıyor. [Veri envanteri](../scripts/report-data-gaps.mjs)

## B292 · 12 Aralık 2026 · amino asitler ve tamamlayıcı bileşenler

- Kaynak tabanı `e33879e`. 923 besinin 1.102 biçiminde kimlik, sıra, eski sayılar ve kaynak işaretleri karşılaştırıldı. 5 hacim ölçümü gram hesabı dışında kaldı. 8.024 geniş katalog kaydı ayrıca tarandı ve değişmedi.
- [Bautista-Expósito ve ark. (2021)](https://doi.org/10.3389/fpls.2021.754287), Tablo 2, BL, GT 0 h. [Dağılım](../data/raw/BELUGA_AA.json) çimlendirilmemiş beluga örneğinin hidrolizle geri kazanılan 17 amino asidini yüzde olarak verir. Toplam 100,02 olduğu için her pay 100,02’ye bölündü. Havuzun büyüklüğü USDA SR28 16069 kuru mercimeğindeki aynı 17 amino asidin mg toplamının 24,63 g proteine oranı ile [06.256](https://www.matvaretabellen.no/en/lentils-black-beluga-uncooked/) kaydındaki 22,5 g proteinden tahmin edildi (Q). Çalışma triptofan vermiyor. W yalnızca 221 × 22,5 / 24,63 mg tahminidir. Asp ve Glu hidroliz sonucu Asn ve Gln’yi içerir. Kükürtlü amino asitlerin geri kazanımı skoru etkileyebilir. Tüm miktarlar ve bunlardan türeyen skor tahmin olarak okunmalı.
- [Max Rubner-Institut BLS 4.0](https://doi.org/10.25826/Data20251217-134202-0), [alt küme](../data/raw/BLS_4_SUBSET.json). Besin ve hazırlama yöntemiyle eşleşen NDB kayıtlarında pozitif değerler kullanıldı. Analiz, derleme, literatür ve veri tabanı değerleri G, tarif, örüntü, yeniden ölçekleme ve formül hesapları R olarak saklandı. İz, tayin sınırı, sıfır ve aktarılmış değerler eklenmedi. BLS amino asitleri g/100 g, [DTU Frida 5.5](https://doi.org/10.11583/DTU.29500682) amino asitleri mg/100 g. Her iki profil ilgili kaydın proteinine bölünüp hedef proteine göre ölçeklendi (R, J). 10 hazır tarifin yeni 178 amino asit miktarı ancak tüm gerekli girdiler mevcutsa hesaplandı. Isıl kayıp kısıtı korundu.
- 209 biçimde 739 BLS tablo değeri ve 1.110 tahmin veya hesap eklendi. 9 esansiyel amino asidin tamamı için kapsam 624’ten 662’ye, 18 amino asit için 597’den 632’ye çıktı. Tüm 248 satır esas alınırsa boş hücre sayısı 189.183’ten 187.334’e indi. Bu sayı partiye özgü ölçümleri de kapsar. Eksik her değer için tüketilen örneğe uygun kaynak bulunamadı. `node scripts/report-data-gaps.mjs --summary` ile yeniden sayılabilir.

## B293 · 12 Aralık 2026

Denetim 923 besinin 1.102 biçimi ve 8.024 ek SR28 kaydı için ayrı çalıştırıldı. Beş içecekte yalnız hacim temeli var. Kalan 9.121 satırın her birinde 248 alan denetlendi. Alanlar arasında numuneye bağlı ağır metaller ve özel araştırma bileşenleri de var. Sayılar her alanın her besinde ölçülebileceği anlamına gelmez.

| Katalog | Önce boş | Şimdi boş | Tablo / çalışma | Tahmin | Uygulama hesabı |
| --- | ---: | ---: | ---: | ---: | ---: |
| Ana, gram | 187.334 | 184.994 | 780 | 1.250 | 310 |
| Tam Katalog eki | 1.438.595 | 1.433.142 | 1.210 | 2.364 | 1.879 |

Son üç sütun eklenen hücreleri kaynak türüne göre sayar. Hesapta tahmin kullanılmışsa sonuç da yaklaşık olarak işaretlenir. 532e85f sürümüyle karşılaştırmada önceki değer ve kaynak kodları korundu. Ana katalogda enerji, protein, yağ, kullanılabilir karbonhidrat ve lif birlikte 1.024 biçimde mevcut. 10 enerji, 8 protein, 20 yağ ve 62 lif boşluğu kaldı.

- [Health Canada CNF 2015](../data/raw/CNF_2015_SUBSET.json). FoodID ile satırlar birleştirildi. USDA bağlantılı gıdalar için CountryCode ile tekil beş haneli NDB eşleşmesi arandı. Mutlak sapma sınırı su için 2 g. Protein ve yağ için yüzde 10 veya sırasıyla 0,3 ve 0,4 g, enerji için yüzde 8 veya 5 kcal sınırlarından büyük olanı kullanıldı. Değerler 100 g başına uygulama biriminde. Amino asitler ve tekil yağ asitleri g biriminden mg birimine çevrildi. Kaynak kodları 0, 3, 7 ve 10 tablo, 2, 4, 102, 107 hesap. Geçici veriler, varsayılan sıfırlar, birimi şüpheli oksalat, nohuttaki aykırı mangan değeri ve eşleşmeyen formlar dışarıda. Omega toplamları 902 ve 903 numaralı kayıtlardan gelir.
- [MEXT 2023](../data/raw/MEXT_2023_SUBSET.json). 27 Mart 2026 tarihli 02, 04, 09 ve 14 tabloları. Tüketim biçimi ve yenebilir 100 g temeli elle eşleştirildi. Su farkı 6 g üstündeyse aktarılmadı. USDA eşlemesinde amino asit tablosunun proteinine oran 0,5 ile 2 arasında ise kaynak mg miktarı bu oranla çarpıldı. Parantezli değerler ve hesaplar tahmin. Doğrudan MEXT örneklerinde kendi kayıt numaraları kullanıldı. İz ve ölçümsüz kodlara sayı verilmedi.
- [BLS 4.0](../data/raw/BLS_4_SUBSET.json). Lif türleri ve yağ asitleri mevcut eşlemelerden genişletildi. Aktarılan değerler tahmin olarak işaretlendi. Üst toplamlarla uyuşmayan eklemeler reddedildi.
- [USDA FNDDS](../data/raw/USDA_FNDDS_AMINO_INPUTS.json). Survey 2021–2023 inputFoods tablosunda her malzemenin SR28 karşılığı ve gramı bulunan, retentionCode değeri 0 olan tarifler seçildi. SR28 protein toplamı ile tarifin 100 g proteini arasındaki fark yüzde 10 sınırında tutuldu. Proteini pozitif her malzemede 18 amino asit aranır. Her amino asidin gram ağırlıklı mg toplamı, aynı karışımın gram ağırlıklı proteinine bölünüp kayıt proteiniyle çarpıldı. Sonuçlar doğrudan analiz sayılmaz.
- MEXT tablosundaki CARTBEQ tanımı için beta-karoten ile alfa-karoten ve beta-kriptoksantin toplamının yarısı toplandı. Girdi kaynağı ortak olmalı. Varsayılan sıfır ve tahmin alınmadı. Retinol veya A vitamini yerine kullanılmaz.

Tekrar üretim için `npm run data`, sonra `node scripts/report-data-gaps.mjs --summary` ve `node scripts/report-data-gaps.mjs --extended --summary`. Besin ve biçim listeleri aynı komutlarda `--summary` kaldırılarak alınır.

## B294 · 12 Aralık 2026 · Ölçüm sınırları, tarifler ve eksik değerler

B293 ile aynı besin ve biçim sırasındaki 9.126 kayıt karşılaştırıldı. Önceki sayısal değerler ve kaynak kodları korundu. 100 g temelinde ana katalogda 258 biçime (229 besin) 1.367, Tam Katalog ekinde üç kayda üç yeni değer geldi. Şalgamın 100 mL etiketinde ayrıca iki sıfır beyanı var. Beş hacim kaydı gram hesabının dışında kalır.

- [Anses Ciqual 2025](https://doi.org/10.57745/RDMHWY), [İngilizce çalışma kitabı](https://doi.org/10.5281/zenodo.17550133), CC BY 4.0. Mevcut kimliklere 166 sayısal alan eklendi. Yağ asitleri gerektiğinde g → mg çevrildi. Yalnız doğrudan Ciqual kaydında 190 üst sınır ve 19 eser bildirim ayrı tutuldu. Miktarlar porsiyonla ölçeklenir. Üst sınır ve eser bildirimler yüzdelere, skora, sıralamaya ve toplamlara girmez.
- [Max Rubner-Institut BLS 4.0](https://doi.org/10.25826/Data20251217-134202-0), CC BY 4.0. Aynı hazırlama biçimine eşlenen kayıtlarda 187 tablo değeri ve 85 kaynak tahmini. Cis izomerleri zincir toplamıyla iki kez toplanmaz. Toplamı aşan eklemeler reddedilir.
- [MEXT](https://www.mext.go.jp/a_menu/syokuhinseibun/mext_00001.html), 2023 eki, 02 ve 09 tabloları. CARTBEQ, F18D1CN9 ve yağ toplamları mevcut gıda numaralarıyla eşlendi. Tempeh 04063 için CHOCDF 15,4 g ve lif 10,2 g. Uygulama farktan 5,2 g lif hariç karbonhidrat hesaplar. Bu yöntem MEXT'in kendi kullanılabilir karbonhidrat hesabından bağımsızdır.
- [Sumak çalışması](https://doi.org/10.3390/foods11040538), Tablo 3. Sicilya numunesinde 15 mineral ve iz element mg/kg biriminden 100 g temeline çevrildi. Ham lif diyet lifi sayılmadı. [Gün kurusu kayısı](https://doi.org/10.1155/ijfo/7273055) ve bu sumak örneğinde toplam karbonhidrat, ağırlıktan su, protein, yağ ve kül çıkarılarak tahmin edildi. Yalnız kayısıda protein, yağ ve karbonhidrat için USDA SR28 FOOD_DES 09032 özgül Atwater katsayıları (3,36 / 8,37 / 3,60 kcal/g) kullanıldı. Başka bir kayısının bileşimi aktarılmadı.
- Ürün beyanları [etiket kayıtlarında](../data/raw/LABEL_PROFILES_2026.json). Kaynakta açıkça yazan 36 gram temelli alan ve iki hacim alanı sıfır olarak kaydedildi. Yuvarlama olasılığı var. Bildirilmeyen değerler boş kaldı.
- 48 hazır tarifte 807 amino asit tahmini. Verim kaybı modellenen tarifler hariç. Her amino asit için bilinen miktarların ağırlıklı toplamı, bu değerin bilindiği malzemelerin protein toplamına bölünür ve tarif proteinine uygulanır. Protein kapsamının en az %95 olması proje eşiğidir. Bu oran bir doğruluk garantisi vermez. Tahminler ≈ ile gösterilir.

### Kalan sayısal boşluklar

Ana katalogdaki 1.097 gram temelli biçimde enerji 9, protein 7, yağ 13, kullanılabilir karbonhidrat 43, lif 56 kayıtta sayısal olarak eksik. Birleşimleri 63 biçim. 736 biçimde dokuz esansiyel, 704 biçimde 18 amino asidin tümü var. 8.024 ek kaydın 504'ünde lif veya kullanılabilir karbonhidrat eksik. 248 alanın tamamı tarandığında ana katalogda 183.627, ekte 1.433.139 sayısal boşluk var. Bu sayılar eser ve sınır bildirimlerini de içerir. Parti özelindeki ağır metal ölçümleri gibi alanlar tüm besinler için genellenemez.

Yeniden üretmek için `node scripts/report-data-gaps.mjs --summary` ve `node scripts/report-data-gaps.mjs --extended --summary` çalıştırılır. `--summary` kaldırıldığında biçimlere göre CSV çıkar.
