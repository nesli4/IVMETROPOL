# İVMETROPOL — Hareketin Şehri

Robot rehber NEVTO ile yedi mahalleyi dolaşılan, Türkiye Yüzyılı Maarif Modeli Fizik Dersi Öğretim Programı'ndaki **tüm mekanik ünitelerini** kapsayan, puanlı ve yıldızlı bir mini oyun derlemesi.

## Kapsam (7 bölge, 22 oyun, 66 görev)

| Bölge | Ünite | Oyunlar |
|---|---|---|
| 📐 Ölçüm Meydanı | 9. sınıf · Kuvvet ve Hareket | Nicelik Ayıklama, Vektör Pilotu, Bilgi Yarışı |
| 🌊 Liman Mahallesi | 9. sınıf · Akışkanlar | Basınç Dalgıcı, Yük Gemisi, Bilgi Yarışı |
| 📈 Grafik Otoyolu | 10. sınıf · Kuvvet ve Hareket | Grafik Sürücüsü, Grafik Dedektifi |
| ⚡ Enerji Vadisi | 10. sınıf · Enerji | Enerji Treni, Enerji Ayıklama, Bilgi Yarışı |
| 🚀 Fırlatma Üssü | 11. sınıf · Kuvvet ve Hareket | Kargo Bırak, Atış Ustası, Newton Kızağı, Viraj Ustası, Bilgi Yarışı |
| 🛰️ Yörünge Kulesi | 12. sınıf · Kuvvet ve Hareket | Tork Dengesi, Kenetlenme, Buz Patencisi, Bilgi Yarışı |
| 🌀 Yay Atölyesi | 12. sınıf · Enerji | Yay Fırlatıcı, Bilgi Yarışı |

Her oyunun 3 seviyesi vardır. Sorular ve deney değerleri her oynayışta rastgele üretilir. Her turdan sonra çözüm yolu açıklanır. Hesaplarda g = 10 m/s² kullanılır.

Oyunda ayrıca şunlar var:
- Her bölgenin kendi görünümü var: beyaz laboratuvar, açık deniz, gün batımı, yeşil vadi, uzay, kutup ışıkları ve pastel atölye.
- Arka planda telifsiz klasik müzik çalar: Beethoven (Neşeye Övgü, Für Elise), Mozart, Grieg, Bach ve Petzold. Müzikler ses dosyası olarak gelmez; notaları kodda yazılıdır ve tarayıcı bunları anında sentezler. 🎵 düğmesiyle kapatılabilir.
- **Puan Kartı:** öğrencinin toplam puanını, 100 üzerinden notunu ve bölge bölge sonuçlarını gösterir. Yazdırılabilir veya PDF olarak kaydedilebilir.
- Puan, kombo çarpanı (×1,25 / ×1,5 / ×2), 1–3 yıldız ve rütbe sistemi.
- **Arena modu:** sınıf düzeyine göre 5 karışık görevlik tur oynanır, tek bir skor çıkar. Sınıf içi yarışma için uygundur.
- 14 başarım ve aynı cihazdaki oyuncular için sıralama ekranı.
- **Öğretmen paneli:** kazanım eşlemesi (FİZ kodları), tüm seviyeleri açma seçeneği ve sonuçları CSV olarak indirme.

## Çalıştırma

`index.html` dosyasına çift tıklayın. Kurulum ya da internet gerekmez. Telefon, tablet ve bilgisayarda çalışır.

GitHub Pages ile yayınlamak için klasörün içindeki her şeyi (`index.html`, `.nojekyll`, `css`, `js`, `assets`) bir depoya yükleyin. Ardından **Settings → Pages → Deploy from a branch → main / (root)** yolunu izleyin.

## Gizlilik

Oyun hiçbir sunucuya veri göndermez. İlerleme yalnızca tarayıcının yerel deposunda (localStorage) tutulur. Sayfanın güvenlik ayarı (CSP) dış bağlantıları engeller.

## Teknik

Oyun saf JavaScript ile yazıldı ve derleme adımı gerektirmez.
- `js/core.js`: oyun kabuğu, puanlama, ses, kayıt.
- `js/content.js`: soru bankaları, ayıklama paketleri, sektörler, kazanımlar, başarımlar.
- `js/games1-4.js`: oyunların kendisi.
- `js/app.js`: ekranlar.

Yazı tipleri SIL OFL 1.1 lisanslıdır.
