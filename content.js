/* İVMETROPOL — içerik: sektörler (üniteler), soru bankaları, ayıklama paketleri, kazanımlar */
(function () {
  'use strict';
  const MQ = window.MQ, U = MQ.U;
  const f = (v, d = 2) => U.fmt(v, d);

  /* ---------- Bilgi yarışı soru bankaları ----------
     {q, a:[doğru, yanlış1, yanlış2, yanlış3], e:'açıklama'}  — seçenekler oyunda karıştırılır.
     gen: rastgele sayılarla soru üreten fonksiyonlar */
  MQ.QUIZ = {};

  MQ.QUIZ.k9 = {
    title: 'Nicelikler, Vektörler ve Hareket',
    items: [
      { q: 'Aşağıdakilerden hangisi SI birim sisteminde temel niceliktir?', a: ['Elektrik akımı', 'Kuvvet', 'Enerji', 'Basınç'], e: 'SI’da 7 temel nicelik vardır: uzunluk, kütle, zaman, elektrik akımı, sıcaklık, madde miktarı ve ışık şiddeti. Diğerleri bunlardan türetilir.' },
      { q: 'Kuvvetin birimi newton (N), temel birimler cinsinden nasıl yazılır?', a: ['kg·m/s²', 'kg·m/s', 'kg·m²/s²', 'kg/(m·s²)'], e: 'F = m·a olduğundan 1 N = 1 kg · 1 m/s² = 1 kg·m/s².' },
      { q: 'Hangisi vektörel bir niceliktir?', a: ['Yer değiştirme', 'Sürat', 'Kütle', 'Enerji'], e: 'Vektörel nicelikler büyüklük + yön bilgisi taşır. Yer değiştirmenin yönü vardır; sürat, kütle ve enerji skalerdir.' },
      { q: 'Hangisi skaler bir niceliktir?', a: ['Alınan yol', 'Hız', 'İvme', 'Ağırlık'], e: 'Alınan yol yalnızca büyüklükle ifade edilir. Hız, ivme ve ağırlık (bir kuvvet) yön içerir.' },
      { q: 'Aynı doğrultuda, zıt yönlü 8 N ve 5 N’luk iki kuvvetin bileşkesi kaç N’dur?', a: ['3 N', '13 N', '40 N', '0 N'], e: 'Zıt yönlü vektörler çıkarılır: 8 − 5 = 3 N, büyük olanın yönünde.' },
      { q: '5 N ve 3 N büyüklüğündeki iki kuvvetin bileşkesi hangisi OLAMAZ?', a: ['9 N', '2 N', '5 N', '8 N'], e: 'Bileşke, |F₁ − F₂| ile F₁ + F₂ arasında olur: 2 N ≤ R ≤ 8 N. 9 N bu aralıkta değildir.' },
      { q: 'Atom çekirdeğindeki proton ve nötronları bir arada tutan temel kuvvet hangisidir?', a: ['Güçlü nükleer kuvvet', 'Zayıf nükleer kuvvet', 'Kütle çekim kuvveti', 'Elektromanyetik kuvvet'], e: 'Güçlü nükleer kuvvet, protonların elektriksel itmesini yenerek çekirdeği bir arada tutar; çok kısa menzillidir.' },
      { q: 'Doğadaki dört temel kuvvetten en zayıfı hangisidir?', a: ['Kütle çekim kuvveti', 'Zayıf nükleer kuvvet', 'Elektromanyetik kuvvet', 'Güçlü nükleer kuvvet'], e: 'Kütle çekimi en zayıf temel kuvvettir; ancak menzili sonsuz olduğu ve hep çekici olduğu için gezegen ölçeğinde baskındır.' },
      { q: 'Radyoaktif beta bozunmasından sorumlu temel kuvvet hangisidir?', a: ['Zayıf nükleer kuvvet', 'Güçlü nükleer kuvvet', 'Kütle çekim kuvveti', 'Elektromanyetik kuvvet'], e: 'Zayıf nükleer kuvvet, beta bozunması gibi parçacık dönüşümlerinden sorumludur.' },
      { q: 'Sürtünme, normal kuvvet ve ip gerilmesi gibi temas kuvvetleri hangi temel kuvvetin sonucudur?', a: ['Elektromanyetik kuvvet', 'Kütle çekim kuvveti', 'Güçlü nükleer kuvvet', 'Zayıf nükleer kuvvet'], e: 'Temas kuvvetleri, atomlar arasındaki elektriksel etkileşimlerden (elektromanyetik kuvvet) kaynaklanır.' },
      { q: 'Bir koşucu 400 m’lik pistte bir tur atıp başladığı noktaya dönüyor. Yer değiştirmesi kaç m’dir?', a: ['0 m', '400 m', '200 m', '800 m'], e: 'Yer değiştirme ilk ve son konum arasındaki farktır. Başladığı yere döndüğü için 0 m; alınan yol ise 400 m.' },
      { q: 'Bir kedi doğuya 6 m, sonra batıya 2 m gidiyor. Yer değiştirmesi nedir?', a: ['4 m doğu', '8 m doğu', '4 m batı', '8 m batı'], e: 'Yer değiştirme = 6 − 2 = 4 m (doğu). Alınan yol ise 6 + 2 = 8 m olur.' },
      { q: 'Hız ile sürat arasındaki temel fark nedir?', a: ['Hız yön içerir, sürat içermez', 'Sürat yön içerir, hız içermez', 'Hız yalnızca düz yolda tanımlıdır', 'Aralarında fark yoktur'], e: 'Hız vektörel (yer değiştirme/zaman), sürat skaler (alınan yol/zaman) bir niceliktir.' },
      { q: 'Duvar saatinin sarkacının hareketi hangi hareket türüne örnektir?', a: ['Titreşim hareketi', 'Öteleme hareketi', 'Dönme hareketi', 'Hiçbiri'], e: 'Bir denge noktası etrafında gidip gelme hareketi titreşim (salınım) hareketidir.' },
      { q: 'Otobüste oturan yolcu, otobüs şoförüne göre nasıl görünür?', a: ['Durgun', 'Şoförle aynı yönde hareketli', 'Şoförle zıt yönde hareketli', 'İvmeli'], e: 'Hareket göreceli bir kavramdır; referans noktası şoför seçilirse yolcunun konumu değişmez, yani durgundur.' },
      { q: 'Bir araç 120 km’lik yolu 1,5 saatte alıyor. Ortalama sürati kaç km/h’tir?', a: ['80 km/h', '180 km/h', '120 km/h', '60 km/h'], e: 'Ortalama sürat = alınan yol / geçen süre = 120 / 1,5 = 80 km/h.' },
      { q: '“Vektörleri uç uca ekleme” yönteminde bileşke vektör nasıl çizilir?', a: ['İlk vektörün başlangıcından son vektörün ucuna', 'Son vektörün ucundan ilk vektörün başlangıcına', 'En uzun vektörün üzerine', 'Vektörlerin orta noktalarını birleştirerek'], e: 'Vektörler uç uca eklenir; bileşke, ilk vektörün başlangıç noktasından son vektörün bitiş noktasına çizilir.' },
    ],
    gen: [
      () => { const [a, b, c] = U.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]]); return { q: `Aralarındaki açı 90° olan ${a} N ve ${b} N’luk iki kuvvetin bileşkesi kaç N’dur?`, a: [`${c} N`, `${a + b} N`, `${b - a} N`, `${a * b} N`], e: `Dik vektörlerde Pisagor: R = √(${a}² + ${b}²) = ${c} N.` }; },
      () => { const v = U.randInt(4, 12) * 5, t = U.pick([2, 3, 4]); return { q: `Sabit ${v} km/h hızla giden araç ${t} saatte kaç km yer değiştirir?`, a: [`${v * t} km`, `${v + t} km`, `${f(v / t, 1)} km`, `${v * t * 2} km`], e: `Δx = v·t = ${v} · ${t} = ${v * t} km.` }; },
      () => { const v = U.pick([36, 54, 72, 90, 108]); return { q: `${v} km/h kaç m/s’dir?`, a: [`${f(v / 3.6, 1)} m/s`, `${f(v * 3.6, 1)} m/s`, `${f(v / 10, 1)} m/s`, `${f(v / 60, 2)} m/s`], e: `km/h → m/s için 3,6’ya bölünür: ${v} / 3,6 = ${f(v / 3.6, 1)} m/s.` }; },
    ],
  };

  MQ.QUIZ.f9 = {
    title: 'Akışkanlar',
    items: [
      { q: 'Bir tuğla en geniş yüzeyi yerine en dar yüzeyi üzerine konursa yere yaptığı basınç nasıl değişir?', a: ['Artar', 'Azalır', 'Değişmez', 'Sıfır olur'], e: 'P = F/A. Ağırlık (F) aynı kalır, temas alanı (A) küçülür; basınç artar.' },
      { q: 'Kar ayakkabılarının (raket) tabanının geniş olmasının amacı nedir?', a: ['Basıncı azaltmak', 'Basıncı artırmak', 'Ağırlığı azaltmak', 'Sürtünmeyi sıfırlamak'], e: 'Geniş taban, aynı ağırlığı daha büyük alana yayarak basıncı azaltır; kişi kara gömülmez.' },
      { q: 'Su dolu bir kapta 5 m derinlikteki sıvı basıncı kaç Pa’dır? (d = 1000 kg/m³, g = 10 m/s²)', a: ['50 000 Pa', '5 000 Pa', '500 Pa', '500 000 Pa'], e: 'P = h·d·g = 5 · 1000 · 10 = 50 000 Pa (50 kPa).' },
      { q: 'Durgun sıvının bir noktadaki basıncı hangisine bağlı DEĞİLDİR?', a: ['Kabın şekline ve taban alanına', 'Derinliğe', 'Sıvının özkütlesine', 'Yer çekimi ivmesine'], e: 'Sıvı basıncı P = h·d·g ile bulunur; kabın şekli ve taban alanı basıncı etkilemez.' },
      { q: 'Barajların duvarlarının tabana doğru kalınlaştırılmasının nedeni nedir?', a: ['Derinlik arttıkça sıvı basıncı artar', 'Su tabanda daha soğuktur', 'Kaldırma kuvveti tabanda azalır', 'Açık hava basıncı tabanda daha büyüktür'], e: 'P = h·d·g: derinlik arttıkça basınç artar; en büyük basınç tabandadır.' },
      { q: 'Deniz seviyesinden yükseklere çıkıldıkça açık hava basıncı nasıl değişir?', a: ['Azalır', 'Artar', 'Değişmez', 'Önce artar sonra azalır'], e: 'Yukarı çıkıldıkça üstteki hava sütunu kısalır ve hava seyrekleşir; açık hava basıncı azalır.' },
      { q: 'Açık hava basıncını cıvalı bir düzenekle ilk kez ölçen bilim insanı kimdir?', a: ['Evangelista Torricelli', 'Blaise Pascal', 'Arşimet', 'Daniel Bernoulli'], e: 'Torricelli (1643), cıva dolu tüp deneyiyle deniz seviyesinde açık hava basıncının yaklaşık 76 cm-Hg olduğunu gösterdi.' },
      { q: 'Su, yüksek bir dağın tepesinde deniz seviyesine göre hangi sıcaklıkta kaynar?', a: ['Daha düşük sıcaklıkta', 'Daha yüksek sıcaklıkta', 'Aynı sıcaklıkta', 'Hiç kaynamaz'], e: 'Açık hava basıncı düştüğü için su daha düşük sıcaklıkta kaynar; bu yüzden düdüklü tencere yükseklerde işe yarar.' },
      { q: 'Bir cisme etki eden kaldırma kuvveti hangilerine bağlıdır?', a: ['Batan hacme ve sıvının özkütlesine', 'Cismin kütlesine', 'Cismin özkütlesine', 'Kabın derinliğine'], e: 'Arşimet ilkesi: F_k = V_batan · d_sıvı · g.' },
      { q: 'Tamamen suya batmış 0,002 m³ hacimli bir cisme etki eden kaldırma kuvveti kaç N’dur? (d_su = 1000 kg/m³, g = 10 m/s²)', a: ['20 N', '2 N', '200 N', '0,2 N'], e: 'F_k = V·d·g = 0,002 · 1000 · 10 = 20 N.' },
      { q: 'Sıvı yüzeyinde dengede yüzen bir cisim için hangisi doğrudur?', a: ['Kaldırma kuvveti ağırlığına eşittir', 'Kaldırma kuvveti ağırlığından büyüktür', 'Kaldırma kuvveti ağırlığından küçüktür', 'Kaldırma kuvveti sıfırdır'], e: 'Dengede yüzen cisimde net kuvvet sıfırdır: F_k = G.' },
      { q: 'Özkütlesi 800 kg/m³ olan bir tahta parçası suya (1000 kg/m³) bırakılırsa ne olur?', a: ['Yüzer', 'Batar', 'Askıda kalır', 'Önce batar sonra yüzer'], e: 'Cismin özkütlesi sıvınınkinden küçükse cisim yüzer. Tahtanın hacminin 800/1000 = %80’i suya batar.' },
      { q: 'Yatay ve daralan bir boruda akan suyun dar kısımdaki hızı ve basıncı için ne söylenebilir?', a: ['Hız artar, basınç azalır', 'Hız azalır, basınç artar', 'İkisi de artar', 'İkisi de azalır'], e: 'Süreklilik: A·v sabit → dar kesitte hız artar. Bernoulli ilkesi: hızın arttığı yerde akışkanın basıncı azalır.' },
      { q: 'Hızlı tren geçerken perondaki güvenlik çizgisinin gerisinde durulmasının fiziksel nedeni nedir?', a: ['Trenin yanındaki hava hızlanır, basınç düşer; kişi trene doğru itilebilir', 'Tren havayı ısıtır', 'Tren kişiyi kütle çekimiyle çeker', 'Rüzgâr kişiyi geriye iter'], e: 'Bernoulli ilkesi: hızlı akan havanın basıncı düşer; arkadaki daha yüksek basınç kişiyi trene doğru iter.' },
      { q: 'Su cenderesinde küçük pistonun alanı 10 cm², büyük pistonun alanı 200 cm²’dir. Küçük pistona 50 N uygulanırsa büyük pistonda kaç N kuvvet oluşur?', a: ['1000 N', '2,5 N', '50 N', '250 N'], e: 'Pascal ilkesi: basınç eşit iletilir. F₂ = F₁ · (A₂/A₁) = 50 · 20 = 1000 N.' },
      { q: 'Pipetle meyve suyu içebilmemizi sağlayan temel etki nedir?', a: ['Açık hava basıncı', 'Kaldırma kuvveti', 'Yüzey gerilimi', 'Kütle çekimi'], e: 'Pipetteki havayı emince içerideki basınç düşer; bardaktaki sıvı yüzeyine etki eden açık hava basıncı sıvıyı pipetten yukarı iter.' },
    ],
    gen: [
      () => { const h = U.randInt(2, 30), d = U.pick([800, 1000, 1200]); const P = h * d * 10; return { q: `Özkütlesi ${f(d, 0)} kg/m³ olan sıvıda ${h} m derinlikteki sıvı basıncı kaç kPa’dır? (g = 10 m/s²)`, a: [`${f(P / 1000, 1)} kPa`, `${f(P / 100, 1)} kPa`, `${f(P / 10000, 1)} kPa`, `${f((P + 100000) / 1000, 1)} kPa`], e: `P = h·d·g = ${h} · ${f(d, 0)} · 10 = ${f(P, 0)} Pa = ${f(P / 1000, 1)} kPa.` }; },
      () => { const V = U.pick([0.01, 0.02, 0.05, 0.1]), d = U.pick([800, 1000, 1200]); const F = V * d * 10; return { q: `${f(V, 2)} m³ hacimli bir cisim özkütlesi ${f(d, 0)} kg/m³ olan sıvıya tamamen batırılıyor. Kaldırma kuvveti kaç N’dur? (g = 10 m/s²)`, a: [`${f(F, 0)} N`, `${f(F / 10, 1)} N`, `${f(F * 10, 0)} N`, `${f(V * d, 0)} N`], e: `F_k = V·d·g = ${f(V, 2)} · ${f(d, 0)} · 10 = ${f(F, 0)} N.` }; },
    ],
  };

  MQ.QUIZ.e10 = {
    title: 'İş, Enerji ve Güç',
    items: [
      { q: '20 N’luk yatay bir kuvvet, bir kutuyu kuvvet doğrultusunda 5 m çekiyor. Kuvvetin yaptığı iş kaç J’dür?', a: ['100 J', '4 J', '25 J', '15 J'], e: 'W = F·Δx = 20 · 5 = 100 J.' },
      { q: 'Bir garson tepsiyi sabit yükseklikte ve sabit hızla yatay olarak taşıyor. Tepsiyi tutan (yukarı yönlü) kuvvetin yaptığı iş nedir?', a: ['Sıfır', 'Pozitif', 'Negatif', 'Tepsinin ağırlığına eşit'], e: 'Kuvvet (düşey) ile yer değiştirme (yatay) birbirine diktir; dik kuvvet iş yapmaz.' },
      { q: '600 J’lük işi 3 s’de yapan bir motorun gücü kaç W’tır?', a: ['200 W', '1800 W', '603 W', '0,005 W'], e: 'P = W/t = 600 / 3 = 200 W.' },
      { q: '2 kg kütleli bir cisim 10 m/s hızla hareket ediyor. Kinetik enerjisi kaç J’dür?', a: ['100 J', '20 J', '200 J', '10 J'], e: 'E_k = ½·m·v² = ½ · 2 · 100 = 100 J.' },
      { q: '4 kg kütleli bir cisim yerden 5 m yükseklikte. Yere göre çekim potansiyel enerjisi kaç J’dür? (g = 10 m/s²)', a: ['200 J', '20 J', '9 J', '2000 J'], e: 'E_p = m·g·h = 4 · 10 · 5 = 200 J.' },
      { q: 'Bir cismin hızı iki katına çıkarsa kinetik enerjisi nasıl değişir?', a: ['4 katına çıkar', '2 katına çıkar', 'Yarıya iner', 'Değişmez'], e: 'E_k ∝ v². Hız 2 katı olursa enerji 2² = 4 katı olur.' },
      { q: 'Sürtünmesiz ortamda serbest düşen bir cisim için hangisi sabit kalır?', a: ['Mekanik enerji', 'Kinetik enerji', 'Potansiyel enerji', 'Hız'], e: 'Sürtünme yoksa potansiyel enerji kinetik enerjiye dönüşür; toplamları (mekanik enerji) korunur.' },
      { q: 'Kuvvet–yer değiştirme grafiğinde grafik ile yatay eksen arasındaki alan neyi verir?', a: ['Yapılan işi', 'Gücü', 'İvmeyi', 'Hızı'], e: 'W = F·Δx olduğundan F–x grafiğinin altındaki alan yapılan işe eşittir.' },
      { q: 'Hangisi yenilenebilir bir enerji kaynağıdır?', a: ['Rüzgâr', 'Kömür', 'Doğal gaz', 'Petrol'], e: 'Rüzgâr doğada sürekli yenilenir. Kömür, petrol ve doğal gaz fosil (yenilenemez) kaynaklardır.' },
      { q: 'Hidroelektrik santralde gerçekleşen temel enerji dönüşümü hangisidir?', a: ['Potansiyel → kinetik → elektrik', 'Kimyasal → ısı → elektrik', 'Nükleer → ısı → elektrik', 'Işık → elektrik'], e: 'Barajda biriken suyun potansiyel enerjisi düşerken kinetik enerjiye, türbin ve jeneratörde elektrik enerjisine dönüşür.' },
      { q: 'Rüzgâr ve güneş enerjisinin ortak bir dezavantajı nedir?', a: ['Üretim hava koşullarına bağlıdır, sürekli değildir', 'Sera gazı salımı çok yüksektir', 'Kaynakları yakında tükenecektir', 'Radyoaktif atık üretirler'], e: 'Bu kaynaklar temiz ve yenilenebilirdir; ancak üretim rüzgâr ve güneşlenme koşullarına bağlı olarak değişir.' },
      { q: 'Fosil yakıtların başlıca çevresel sorunu nedir?', a: ['Karbondioksit salımıyla küresel ısınmaya katkı', 'Gürültü kirliliği', 'Ses dalgası üretmesi', 'Mıknatıslanma'], e: 'Fosil yakıtların yanması CO₂ ve başka kirleticiler açığa çıkarır; sera etkisini artırır.' },
      { q: '1 watt aşağıdakilerden hangisine eşittir?', a: ['1 J/s', '1 N·m', '1 J·s', '1 N/s'], e: 'Güç, birim zamanda yapılan iştir: 1 W = 1 J / 1 s.' },
      { q: 'Bir asansör 500 kg’lık yükü 20 s’de sabit hızla 10 m yukarı çıkarıyor. Asansörün gücü kaç W’tır? (g = 10 m/s²)', a: ['2500 W', '50 000 W', '250 W', '25 000 W'], e: 'W = m·g·h = 500·10·10 = 50 000 J; P = W/t = 50 000 / 20 = 2500 W.' },
      { q: 'Kütleleri aynı iki koşucudan merdiveni daha kısa sürede çıkan için ne söylenebilir?', a: ['Daha büyük güç harcamıştır', 'Daha fazla iş yapmıştır', 'Daha az iş yapmıştır', 'Güçleri eşittir'], e: 'İkisi de aynı işi (m·g·h) yapar; işi daha kısa sürede yapan daha büyük güç harcar.' },
      { q: 'Yay ile fırlatılan oyuncak araba hangi enerji dönüşümünü yapar?', a: ['Esneklik potansiyel → kinetik', 'Kinetik → esneklik potansiyel', 'Kimyasal → elektrik', 'Isı → kinetik'], e: 'Sıkıştırılan yayda depolanan esneklik potansiyel enerjisi arabanın kinetik enerjisine dönüşür.' },
    ],
    gen: [
      () => { const m = U.pick([2, 4, 5, 10]), v = U.pick([2, 4, 6, 10]); const E = 0.5 * m * v * v; return { q: `${m} kg kütleli bir cisim ${v} m/s hızla hareket ediyor. Kinetik enerjisi kaç J’dür?`, a: [`${f(E, 0)} J`, `${f(m * v, 0)} J`, `${f(m * v * v, 0)} J`, `${f(E / 2, 0)} J`], e: `E_k = ½·m·v² = ½ · ${m} · ${v * v} = ${f(E, 0)} J.` }; },
      () => { const W = U.pick([1200, 1800, 2400, 3600]), t = U.pick([4, 6, 12]); return { q: `${f(W, 0)} J’lük iş ${t} s’de yapılıyor. Güç kaç W’tır?`, a: [`${f(W / t, 0)} W`, `${f(W * t, 0)} W`, `${f(W / t / 10, 0)} W`, `${f(W - t, 0)} W`], e: `P = W/t = ${f(W, 0)} / ${t} = ${f(W / t, 0)} W.` }; },
      () => { const m = U.pick([2, 3, 5]), h = U.pick([5, 20, 45]); const v = Math.sqrt(2 * 10 * h); return { q: `Sürtünmesiz ortamda ${h} m yükseklikten serbest bırakılan ${m} kg’lık cisim yere kaç m/s hızla çarpar? (g = 10 m/s²)`, a: [`${f(v, 0)} m/s`, `${f(2 * 10 * h, 0)} m/s`, `${f(v / 2, 0)} m/s`, `${f(m * v, 0)} m/s`], e: `m·g·h = ½·m·v² → v = √(2·g·h) = √(${2 * 10 * h}) = ${f(v, 0)} m/s. Kütle sonucu etkilemez.` }; },
    ],
  };

  MQ.QUIZ.n11 = {
    title: 'Newton, Sürtünme, Atışlar ve Çembersel Hareket',
    items: [
      { q: 'Serbest bırakılan bir cismin 3 s sonundaki hızı kaç m/s’dir? (g = 10 m/s², hava direnci yok)', a: ['30 m/s', '45 m/s', '15 m/s', '90 m/s'], e: 'v = g·t = 10 · 3 = 30 m/s.' },
      { q: 'Serbest düşen bir cisim ilk 2 saniyede kaç m yol alır? (g = 10 m/s²)', a: ['20 m', '40 m', '10 m', '5 m'], e: 'h = ½·g·t² = ½ · 10 · 4 = 20 m.' },
      { q: 'Havası boşaltılmış bir tüpte çekiç ve tüy aynı yükseklikten bırakılırsa ne olur?', a: ['Aynı anda yere düşerler', 'Çekiç önce düşer', 'Tüy önce düşer', 'Tüy havada kalır'], e: 'Hava direnci yokken tüm cisimler aynı ivmeyle (g) düşer; kütleden bağımsızdır.' },
      { q: 'Otobüs aniden fren yaptığında yolcuların öne doğru savrulması hangi yasayla açıklanır?', a: ['Eylemsizlik yasası (1. yasa)', 'Dinamiğin temel yasası (2. yasa)', 'Etki–tepki yasası (3. yasa)', 'Kütle çekim yasası'], e: 'Cisimler hareket durumlarını korumak ister; otobüs yavaşlarken yolcunun gövdesi hareketine devam eder.' },
      { q: 'Bir cisme etki eden net kuvvet 2 katına çıkarılırsa (kütle aynı) ivmesi nasıl değişir?', a: ['2 katına çıkar', '4 katına çıkar', 'Yarıya iner', 'Değişmez'], e: 'a = F_net / m. Kütle sabitken ivme net kuvvetle doğru orantılıdır.' },
      { q: '4 kg kütleli bir cisme 20 N net kuvvet etki ediyor. İvmesi kaç m/s²’dir?', a: ['5 m/s²', '80 m/s²', '0,2 m/s²', '24 m/s²'], e: 'a = F/m = 20 / 4 = 5 m/s².' },
      { q: 'Etki–tepki kuvvetleri için hangisi doğrudur?', a: ['Farklı cisimlere etki ederler, eşit büyüklükte ve zıt yönlüdürler', 'Aynı cisme etki eder ve birbirini dengelerler', 'Tepki kuvveti her zaman daha küçüktür', 'Yalnızca temas olduğunda oluşurlar'], e: 'Etki–tepki çiftleri farklı cisimler üzerindedir; bu yüzden birbirlerini dengelemezler. Kütle çekimi gibi temassız etkileşimlerde de oluşurlar.' },
      { q: 'Masada duran bir kitabın serbest cisim diyagramında hangi kuvvetler bulunur?', a: ['Ağırlık (aşağı) ve normal kuvvet (yukarı)', 'Yalnızca ağırlık', 'Ağırlık ve sürtünme', 'Normal kuvvet ve hareket kuvveti'], e: 'Kitaba Dünya’nın çekimi (G) ve masanın tepkisi (N) etki eder; eşit ve zıt oldukları için kitap durgundur.' },
      { q: 'Aynı yüzey çifti için statik sürtünme katsayısı ile kinetik sürtünme katsayısı genellikle nasıl karşılaştırılır?', a: ['Statik katsayı daha büyüktür', 'Kinetik katsayı daha büyüktür', 'Eşittirler', 'Kıyaslanamazlar'], e: 'Bir cismi harekete geçirmek, hareketini sürdürmekten daha zordur: μ_s > μ_k.' },
      { q: 'Basit sürtünme modelinde (f = μ·N) sürtünme kuvveti hangisine bağlı DEĞİLDİR?', a: ['Temas yüzeyinin alanına', 'Normal kuvvete', 'Yüzeylerin cinsine', 'Yüzeylerin pürüzlülüğüne'], e: 'f = μ·N modelinde temas alanı yer almaz; μ yüzeylerin cinsine/pürüzlülüğüne, N ise bastırma kuvvetine bağlıdır.' },
      { q: '10 kg’lık bir kutu yatay zeminde kayıyor (μ_k = 0,3). Kinetik sürtünme kuvveti kaç N’dur? (g = 10 m/s²)', a: ['30 N', '3 N', '300 N', '33 N'], e: 'N = m·g = 100 N; f = μ·N = 0,3 · 100 = 30 N.' },
      { q: 'Bir paraşütçü limit hıza ulaştığında hangisi doğrudur?', a: ['Net kuvvet sıfırdır, sabit hızla düşer', 'İvmesi g’ye eşittir', 'Hava direnci sıfırdır', 'Hızı artmaya devam eder'], e: 'Hava direnci ağırlığa eşitlenince net kuvvet sıfır olur; cisim sabit (limit) hızla düşer.' },
      { q: 'Aynı şekil ve büyüklükteki iki cisimden hangisinin limit hızı daha büyüktür?', a: ['Kütlesi büyük olanın', 'Kütlesi küçük olanın', 'İkisi de eşit', 'Daha yavaş bırakılanın'], e: 'Limit hızda F_direnç = m·g. Ağırlığı büyük olan cismi dengeleyecek direnç için daha büyük hız gerekir.' },
      { q: 'Düzgün çembersel hareket yapan bir cisimde hangisi sabittir?', a: ['Sürat (hızın büyüklüğü)', 'Hız vektörü', 'İvme vektörü', 'Konum vektörü'], e: 'Hızın büyüklüğü sabittir, yönü sürekli değişir. Bu yüzden merkezcil ivme vardır.' },
      { q: 'Düzgün çembersel harekette merkezcil ivmenin yönü nereye doğrudur?', a: ['Çemberin merkezine', 'Hareket yönüne (teğet)', 'Merkezden dışarı', 'Yukarı'], e: 'Merkezcil ivme her an çemberin merkezine yöneliktir: a = v²/r.' },
      { q: '2 m yarıçaplı çembersel yörüngede 4 m/s süratle dönen cismin merkezcil ivmesi kaç m/s²’dir?', a: ['8 m/s²', '2 m/s²', '16 m/s²', '32 m/s²'], e: 'a = v²/r = 16 / 2 = 8 m/s².' },
      { q: 'Çembersel hareket yapan taşın ipi koparsa taş hangi yönde hareket eder?', a: ['Koptuğu andaki hız yönünde (teğet)', 'Merkeze doğru', 'Merkezden dışarı doğru (yarıçap boyunca)', 'Çembersel hareketine devam eder'], e: 'Merkezcil kuvvet ortadan kalkınca taş eylemsizlik nedeniyle o anki hız yönünde, yani teğet doğrultuda gider.' },
      { q: 'Hava direncinin ihmal edildiği yatay atışta cismin hareketi için hangisi doğrudur?', a: ['Yatayda sabit hızlı, düşeyde serbest düşme', 'Yatayda ivmeli, düşeyde sabit hızlı', 'İki yönde de sabit hızlı', 'İki yönde de yavaşlayan'], e: 'Yatayda kuvvet yoktur (sabit hız); düşeyde yalnızca ağırlık vardır (a = g).' },
    ],
    gen: [
      () => { const t = U.pick([2, 3, 4, 5]); return { q: `Serbest bırakılan cisim ${t} s’de kaç m düşer? (g = 10 m/s²)`, a: [`${5 * t * t} m`, `${10 * t} m`, `${10 * t * t} m`, `${5 * t} m`], e: `h = ½·g·t² = 5 · ${t * t} = ${5 * t * t} m.` }; },
      () => { const v = U.pick([6, 8, 10, 12]), r = U.pick([2, 4, 8]); return { q: `${r} m yarıçaplı virajı ${v} m/s süratle alan aracın merkezcil ivmesi kaç m/s²’dir?`, a: [`${f(v * v / r, 1)} m/s²`, `${f(v / r, 1)} m/s²`, `${f(v * v * r, 0)} m/s²`, `${f(v * r, 0)} m/s²`], e: `a = v²/r = ${v * v} / ${r} = ${f(v * v / r, 1)} m/s².` }; },
      () => { const m = U.pick([2, 5, 8]), F = U.pick([30, 40, 60]), mu = U.pick([0.1, 0.2, 0.3]); const a = (F - mu * m * 10) / m; return { q: `${m} kg’lık kutu yatay zeminde ${F} N’luk yatay kuvvetle çekiliyor (μ_k = ${f(mu, 1)}). İvmesi kaç m/s²’dir? (g = 10 m/s²)`, a: [`${f(a, 1)} m/s²`, `${f(F / m, 1)} m/s²`, `${f((F + mu * m * 10) / m, 1)} m/s²`, `${f(mu * 10, 1)} m/s²`], e: `f = μ·m·g = ${f(mu * m * 10, 0)} N; F_net = ${F} − ${f(mu * m * 10, 0)} = ${f(F - mu * m * 10, 0)} N; a = F_net/m = ${f(a, 1)} m/s².` }; },
    ],
  };

  MQ.QUIZ.t12 = {
    title: 'Tork, Denge, Momentum ve Açısal Momentum',
    items: [
      { q: '20 N’luk bir kuvvet, dönme eksenine 0,5 m uzaklıktan kola dik uygulanıyor. Tork kaç N·m’dir?', a: ['10 N·m', '40 N·m', '20,5 N·m', '0,025 N·m'], e: 'τ = F·d = 20 · 0,5 = 10 N·m.' },
      { q: 'Kapı kollarının menteşeden uzağa yerleştirilmesinin nedeni nedir?', a: ['Aynı kuvvetle daha büyük tork elde etmek', 'Kapının kütlesini azaltmak', 'Sürtünmeyi artırmak', 'Kapının ağırlık merkezini değiştirmek'], e: 'τ = F·d: dönme eksenine uzaklık arttıkça aynı kuvvetle daha büyük tork oluşur.' },
      { q: 'Kuvvet, doğrultusu dönme ekseninden geçecek şekilde uygulanırsa tork ne olur?', a: ['Sıfır olur', 'En büyük olur', 'Kuvvete eşit olur', 'Negatif olur'], e: 'Kuvvetin doğrultusu eksenden geçerse dik uzaklık (moment kolu) sıfırdır; tork da sıfırdır.' },
      { q: 'Bir cismin tam dengede (öteleme ve dönme) olması için hangi koşullar gerekir?', a: ['Net kuvvet ve net tork sıfır olmalı', 'Yalnızca net kuvvet sıfır olmalı', 'Yalnızca net tork sıfır olmalı', 'Cisim durgun olmalı'], e: 'ΣF = 0 öteleme dengesini, Στ = 0 dönme dengesini sağlar.' },
      { q: 'Halka (simit) şeklindeki düzgün bir cismin kütle merkezi nerededir?', a: ['Halkanın merkezinde, cismin dışında', 'Halkanın üzerindeki herhangi bir noktada', 'Halkanın en alt noktasında', 'Tanımsızdır'], e: 'Kütle merkezi cismin içinde olmak zorunda değildir; simetrik halkada merkezdeki boşluktadır.' },
      { q: '3 kg kütleli cisim 4 m/s hızla hareket ediyor. Momentumu kaç kg·m/s’dir?', a: ['12 kg·m/s', '24 kg·m/s', '7 kg·m/s', '0,75 kg·m/s'], e: 'p = m·v = 3 · 4 = 12 kg·m/s.' },
      { q: 'Bir cisme uygulanan itme (F·Δt) neye eşittir?', a: ['Momentum değişimine', 'Kinetik enerji değişimine', 'Yapılan işe', 'Güce'], e: 'F·Δt = Δp. Newton’ın 2. yasasının momentum biçimidir.' },
      { q: 'Otomobillerdeki hava yastığı yaralanmaları neden azaltır?', a: ['Çarpışma süresini uzatarak ortalama kuvveti küçültür', 'Momentum değişimini sıfırlar', 'Sürücünün kütlesini azaltır', 'Hızı artırır'], e: 'Δp aynıdır; F = Δp/Δt olduğundan süre uzayınca ortalama kuvvet küçülür.' },
      { q: 'Sürtünmesiz yolda iki araba çarpışıyor. Hangisi kesinlikle korunur?', a: ['Toplam momentum', 'Toplam kinetik enerji', 'Her arabanın hızı', 'Her arabanın momentumu'], e: 'Dış kuvvet yoksa sistemin toplam momentumu korunur. Kinetik enerji yalnızca esnek çarpışmada korunur.' },
      { q: 'Tüfeğin ateşlendiğinde geri tepmesinin nedeni nedir?', a: ['Momentumun korunumu', 'Enerjinin yok olması', 'Sürtünme', 'Kütle çekimi'], e: 'Başlangıçta toplam momentum sıfırdır; mermi ileri momentum kazanınca tüfek eşit büyüklükte geri momentum kazanır.' },
      { q: 'Cisimlerin çarpışıp kenetlendiği (tamamen esnek olmayan) çarpışmada hangisi doğrudur?', a: ['Momentum korunur, kinetik enerji korunmaz', 'Kinetik enerji korunur, momentum korunmaz', 'İkisi de korunur', 'İkisi de korunmaz'], e: 'Kenetlenmede momentum korunur; kinetik enerjinin bir kısmı ısıya, sese ve deformasyona dönüşür.' },
      { q: 'Bir cismin eylemsizlik momenti neye bağlıdır?', a: ['Kütlesine ve kütlenin dönme eksenine göre dağılımına', 'Yalnızca hızına', 'Yalnızca rengine ve şekline', 'Yalnızca açısal hızına'], e: 'I = Σm·r²: aynı kütle eksenden uzağa dağıldıkça eylemsizlik momenti büyür.' },
      { q: 'Dönen bir buz patencisi kollarını vücuduna çekince ne olur?', a: ['Eylemsizlik momenti azalır, açısal hızı artar', 'Eylemsizlik momenti artar, açısal hızı artar', 'Açısal momentumu artar', 'Açısal hızı azalır'], e: 'Dış tork yoksa L = I·ω korunur. I azalınca ω artar.' },
      { q: 'Bir sisteme etki eden net dış tork sıfırsa hangisi korunur?', a: ['Açısal momentum', 'Açısal hız', 'Eylemsizlik momenti', 'Çizgisel hız'], e: 'Net dış tork sıfırsa L = I·ω sabit kalır; I değişirse ω da değişir.' },
      { q: '2 kg kütleli top duvara 3 m/s hızla dik çarpıp 3 m/s hızla geri dönüyor. Momentum değişiminin büyüklüğü kaç kg·m/s’dir?', a: ['12 kg·m/s', '0 kg·m/s', '6 kg·m/s', '18 kg·m/s'], e: 'Yön değiştiği için: Δp = m·(v_son − v_ilk) = 2·(−3 − 3) = −12 → büyüklüğü 12 kg·m/s.' },
      { q: 'Dönme ekseninden 2 m uzaktaki 1 kg’lık noktasal kütlenin eylemsizlik momenti kaç kg·m²’dir?', a: ['4 kg·m²', '2 kg·m²', '1 kg·m²', '8 kg·m²'], e: 'I = m·r² = 1 · 2² = 4 kg·m².' },
    ],
    gen: [
      () => { const F = U.pick([10, 20, 40, 50]), d = U.pick([0.2, 0.5, 1.5, 2]); return { q: `${F} N’luk kuvvet, eksene ${f(d, 1)} m uzaklıktan kola dik uygulanıyor. Tork kaç N·m’dir?`, a: [`${f(F * d, 1)} N·m`, `${f(F / d, 1)} N·m`, `${f(F + d, 1)} N·m`, `${f(F * d * 2, 1)} N·m`], e: `τ = F·d = ${F} · ${f(d, 1)} = ${f(F * d, 1)} N·m.` }; },
      () => { const m = U.pick([1000, 1500, 2000]), v = U.pick([10, 20]), t = U.pick([0.1, 0.2, 0.5]); const F = m * v / t; return { q: `${f(m, 0)} kg’lık araç ${v} m/s hızdan ${f(t, 1)} s’de duruyor. Ortalama durdurma kuvveti kaç N’dur?`, a: [`${f(F, 0)} N`, `${f(m * v, 0)} N`, `${f(m * v * t, 0)} N`, `${f(F / 10, 0)} N`], e: `F = Δp/Δt = ${f(m, 0)} · ${v} / ${f(t, 1)} = ${f(F, 0)} N.` }; },
      () => { const I1 = U.pick([2, 3, 4]), w1 = U.pick([2, 3, 4]), I2 = U.pick([1, 1.5, 2].filter((x) => x < I1)); return { q: `Eylemsizlik momenti ${I1} kg·m² olan patenci ${w1} rad/s ile dönüyor. Kollarını çekip eylemsizlik momentini ${f(I2, 1)} kg·m²’ye düşürürse açısal hızı kaç rad/s olur?`, a: [`${f(I1 * w1 / I2, 1)} rad/s`, `${f(I2 * w1 / I1, 1)} rad/s`, `${w1} rad/s`, `${f(I1 * w1 * I2, 1)} rad/s`], e: `I₁·ω₁ = I₂·ω₂ → ω₂ = ${I1}·${w1} / ${f(I2, 1)} = ${f(I1 * w1 / I2, 1)} rad/s.` }; },
    ],
  };

  MQ.QUIZ.y12 = {
    title: 'Yay, Sürtünme İşi, Enerjinin Korunumu ve Verim',
    items: [
      { q: 'Bir yaya 20 N’luk ağırlık asılınca yay 0,1 m uzuyor. Yay sabiti kaç N/m’dir?', a: ['200 N/m', '2 N/m', '20 N/m', '0,005 N/m'], e: 'F = k·x → k = F/x = 20 / 0,1 = 200 N/m.' },
      { q: 'Yay sabiti 400 N/m olan yay 0,1 m sıkıştırılıyor. Yayda depolanan esneklik potansiyel enerjisi kaç J’dür?', a: ['2 J', '4 J', '20 J', '40 J'], e: 'E = ½·k·x² = ½ · 400 · 0,01 = 2 J.' },
      { q: 'Bir yayın sıkışma miktarı 2 katına çıkarılırsa depolanan enerji nasıl değişir?', a: ['4 katına çıkar', '2 katına çıkar', 'Değişmez', 'Yarıya iner'], e: 'E = ½·k·x²: enerji sıkışmanın karesiyle orantılıdır; 2² = 4 kat.' },
      { q: 'Bir yayın kuvvet–uzama (F–x) grafiğinin eğimi neyi verir?', a: ['Yay sabitini', 'Esneklik potansiyel enerjisini', 'Yapılan işi', 'Gücü'], e: 'F = k·x doğrusaldır; eğim F/x = k. Grafiğin altındaki alan ise depolanan enerjiyi verir.' },
      { q: 'Bir yayın F–x grafiğinin altındaki alan neyi verir?', a: ['Yayda depolanan esneklik potansiyel enerjisini', 'Yay sabitini', 'Yayın kütlesini', 'Ortalama kuvveti'], e: 'Alan = ½·F·x = ½·k·x², yani esneklik potansiyel enerjisi.' },
      { q: 'Kayan bir cisme etki eden kinetik sürtünme kuvvetinin yaptığı iş için hangisi doğrudur?', a: ['Negatiftir; mekanik enerjiyi ısıya dönüştürür', 'Pozitiftir; cismi hızlandırır', 'Her zaman sıfırdır', 'Cismin kütlesinden bağımsızdır'], e: 'Sürtünme harekete zıt yönlüdür; yaptığı iş negatiftir ve mekanik enerji iç enerjiye (ısıya) dönüşür.' },
      { q: '10 kg’lık kutu μ_k = 0,2 olan yüzeyde 5 m kayıyor. Sürtünmenin yaptığı işin büyüklüğü kaç J’dür? (g = 10 m/s²)', a: ['100 J', '50 J', '10 J', '1000 J'], e: 'f = μ·m·g = 0,2·10·10 = 20 N; W = f·d = 20·5 = 100 J.' },
      { q: 'Bir motor 1000 J enerji harcayıp 750 J yararlı iş yapıyor. Verimi yüzde kaçtır?', a: ['%75', '%25', '%133', '%7,5'], e: 'Verim = (yararlı iş / harcanan enerji) · 100 = 750/1000 · 100 = %75.' },
      { q: 'Gerçek makinelerde verimin %100 olamamasının temel nedeni nedir?', a: ['Enerjinin bir kısmı sürtünme vb. yollarla ısıya dönüşür', 'Enerji yok olur', 'Makinelerin kütlesi vardır', 'Yer çekimi enerjiyi yutar'], e: 'Enerji korunur ama bir kısmı yararlı olmayan biçimlere (ısı, ses) dönüşür.' },
      { q: 'Enerjinin korunumu ilkesi neyi ifade eder?', a: ['Enerji yoktan var edilemez, vardan yok edilemez; yalnızca biçim değiştirir', 'Mekanik enerji her zaman korunur', 'Kinetik enerji her zaman sabittir', 'Enerji yalnızca ısıya dönüşebilir'], e: 'Toplam enerji korunur. Sürtünme olsa da kaybolan mekanik enerji ısı olarak ortamdadır.' },
      { q: 'Yay sabiti büyük olan bir yay için hangisi doğrudur?', a: ['Aynı kuvvetle daha az uzar', 'Aynı kuvvetle daha çok uzar', 'Hiç enerji depolamaz', 'Kütlesi daha küçüktür'], e: 'x = F/k: k büyüdükçe aynı kuvvetle oluşan uzama küçülür; yay daha “sert”tir.' },
      { q: 'Okçu yayı gerip oku fırlatıyor. Doğru enerji dönüşüm sırası hangisidir?', a: ['Kas (kimyasal) → esneklik potansiyel → okun kinetik enerjisi', 'Kinetik → kimyasal → esneklik', 'Isı → kinetik → esneklik', 'Esneklik → kimyasal → kinetik'], e: 'Okçu yayı gererken kas enerjisini yayda depolar; bırakınca bu enerji okun kinetik enerjisine dönüşür.' },
      { q: 'Bir bisikletli frene basarak yokuştan sabit hızla iniyor. Mekanik enerjisi nasıl değişir?', a: ['Azalır', 'Artar', 'Değişmez', 'Önce artar sonra azalır'], e: 'Hız (kinetik enerji) sabit, yükseklik (potansiyel) azalıyor; mekanik enerji azalır ve frenlerde ısıya dönüşür.' },
      { q: 'Verimi %80 olan bir vinç 4000 J yararlı iş yapmak için kaç J enerji harcar?', a: ['5000 J', '3200 J', '4800 J', '4000 J'], e: 'Harcanan = yararlı / verim = 4000 / 0,8 = 5000 J.' },
    ],
    gen: [
      () => { const k = U.pick([100, 200, 400, 800]), x = U.pick([0.1, 0.2, 0.3]); const E = 0.5 * k * x * x; return { q: `Yay sabiti ${k} N/m olan yay ${f(x, 1)} m sıkıştırılıyor. Depolanan enerji kaç J’dür?`, a: [`${f(E, 1)} J`, `${f(k * x, 1)} J`, `${f(k * x * x, 1)} J`, `${f(0.5 * k * x, 1)} J`], e: `E = ½·k·x² = ½ · ${k} · ${f(x * x, 2)} = ${f(E, 1)} J.` }; },
      () => { const Ein = U.pick([500, 800, 1000, 2000]), eta = U.pick([0.4, 0.6, 0.75, 0.9]); return { q: `Verimi %${f(eta * 100, 0)} olan bir makineye ${f(Ein, 0)} J enerji veriliyor. Yararlı iş kaç J’dür?`, a: [`${f(Ein * eta, 0)} J`, `${f(Ein / eta, 0)} J`, `${f(Ein * (1 - eta), 0)} J`, `${f(Ein, 0)} J`], e: `Yararlı iş = verim · harcanan = ${f(eta, 2)} · ${f(Ein, 0)} = ${f(Ein * eta, 0)} J.` }; },
    ],
  };

  /* ---------- Ayıklama paketleri ---------- */
  MQ.SORT = {
    temel: { bins: ['Temel', 'Türetilmiş'], items: [
      ['Kütle', 0], ['Uzunluk', 0], ['Zaman', 0], ['Elektrik akımı', 0], ['Sıcaklık', 0], ['Madde miktarı', 0], ['Işık şiddeti', 0], ['kilogram (kg)', 0], ['metre (m)', 0], ['saniye (s)', 0], ['amper (A)', 0], ['kelvin (K)', 0], ['mol', 0], ['kandela (cd)', 0],
      ['Hız', 1], ['Kuvvet', 1], ['Enerji', 1], ['Basınç', 1], ['Hacim', 1], ['Özkütle', 1], ['İvme', 1], ['Güç', 1], ['Alan', 1], ['Momentum', 1], ['Elektrik yükü', 1], ['newton (N)', 1], ['joule (J)', 1], ['pascal (Pa)', 1], ['watt (W)', 1], ['m/s²', 1]],
      why: (t, b) => b === 0 ? `${t}: SI’daki 7 temel nicelikten (veya birimden) biri.` : `${t}: temel niceliklerden türetilir.` },
    skaler: { bins: ['Skaler', 'Vektörel'], items: [
      ['Kütle', 0], ['Zaman', 0], ['Sürat', 0], ['Enerji', 0], ['Sıcaklık', 0], ['Hacim', 0], ['İş', 0], ['Güç', 0], ['Özkütle', 0], ['Alınan yol', 0], ['Basınç', 0], ['Elektrik yükü', 0], ['Uzunluk', 0],
      ['Hız', 1], ['İvme', 1], ['Kuvvet', 1], ['Yer değiştirme', 1], ['Ağırlık', 1], ['Momentum', 1], ['Konum', 1], ['İtme', 1], ['Tork', 1], ['Elektrik alan', 1], ['Kaldırma kuvveti', 1], ['Sürtünme kuvveti', 1]],
      why: (t, b) => b === 0 ? `${t}: yalnızca büyüklük ve birimle tam ifade edilir.` : `${t}: büyüklüğün yanında yönü de vardır.` },
    hareket: { bins: ['Öteleme', 'Dönme', 'Titreşim'], items: [
      ['Düz rayda giden tren', 0], ['Aşağı inen asansör', 0], ['Karda kayan kızak', 0], ['Ağaçtan düşen elma', 0], ['Pistte koşan atlet', 0], ['Yürüyen bantta taşınan valiz', 0],
      ['Vantilatör pervanesi', 1], ['Dünya’nın kendi ekseni etrafında dönmesi', 1], ['Saatin akrebi', 1], ['Bilgisayar fanı', 1], ['Dönen topaç', 1], ['Çamaşır makinesi tamburu', 1],
      ['Gitar teli', 2], ['Diyapazon', 2], ['Duvar saatinin sarkacı', 2], ['Yaya bağlı kütle', 2], ['Hoparlör zarı', 2], ['Telefonun titreşim motoru', 2], ['Dalgalanan bayrak direği ucu', 2]],
      why: (t, b) => `${t}: ${['cisim bir yerden başka bir yere yer değiştirir', 'cisim bir eksen etrafında döner', 'cisim bir denge noktası etrafında gidip gelir'][b]}.` },
    kaynak: { bins: ['Yenilenebilir', 'Yenilenemez'], items: [
      ['Güneş', 0], ['Rüzgâr', 0], ['Hidroelektrik', 0], ['Jeotermal', 0], ['Biyokütle', 0], ['Dalga enerjisi', 0], ['Gel-git enerjisi', 0], ['Odun (sürdürülebilir orman)', 0],
      ['Kömür', 1], ['Petrol', 1], ['Doğal gaz', 1], ['Uranyum (nükleer)', 1], ['Linyit', 1], ['Benzin', 1], ['Mazot', 1]],
      why: (t, b) => b === 0 ? `${t}: doğada kısa sürede kendini yeniler.` : `${t}: oluşması milyonlarca yıl sürer, tükenir.` },
    depo: { bins: ['Kinetik', 'Çekim potansiyel', 'Esneklik potansiyel'], items: [
      ['Yuvarlanan top', 0], ['Esen rüzgâr', 0], ['Akan nehir suyu', 0], ['Koşan çita', 0], ['Uçmakta olan ok', 0], ['Dönen türbin pervanesi', 0],
      ['Baraj gölündeki su', 1], ['Raftaki kitap', 1], ['Dağ tepesindeki kaya', 1], ['Tavandan sarkan avize', 1], ['Kulede bekleyen asansör', 1],
      ['Gerilmiş lastik', 2], ['Sıkıştırılmış yay', 2], ['Gerilmiş okçu yayı', 2], ['Kurulmuş saat zembereği', 2], ['Bükülmüş cetvel', 2], ['Gerilmiş trambolin', 2]],
      why: (t, b) => `${t}: ${['hareket ettiği için kinetik enerjisi vardır', 'yüksekte durduğu için çekim potansiyel enerjisi vardır', 'şekli bozulduğu için esneklik potansiyel enerjisi vardır'][b]}.` },
    donusum: { bins: ['Elektrik → Hareket', 'Hareket → Elektrik', 'Kimyasal → Isı'], items: [
      ['Elektrik motoru', 0], ['Mikser', 0], ['Vantilatör', 0], ['Elektrikli süpürge', 0], ['Elektrikli scooter', 0],
      ['Dinamo', 1], ['Rüzgâr türbini', 1], ['Hidroelektrik jeneratörü', 1], ['El fenerinin kurmalı jeneratörü', 1],
      ['Doğal gaz sobası', 2], ['Odun ateşi', 2], ['Kamp ocağı', 2], ['Mangal kömürü', 2]],
      why: (t, b) => `${t}: ${['elektrik enerjisini hareket enerjisine dönüştürür', 'hareket enerjisini elektrik enerjisine dönüştürür', 'yakıtın kimyasal enerjisini ısıya dönüştürür'][b]}.` },
  };

  /* ---------- Sektörler (Maarif Modeli üniteleri) ---------- */
  MQ.SECTORS = [
    { id: 's1', grade: 9, unit: '9. Sınıf · 2. Ünite: Kuvvet ve Hareket', name: 'Ölçüm Meydanı', icon: '📐', color: '#4FD1C5', theme: 'lab', music: 'prelude',
      story: 'NEVTO: “Şehrin bütün tabelaları karışmış! Önce nicelikleri ve vektörleri düzene sokalım.”',
      games: ['sort9', 'vector', 'quiz9k'] },
    { id: 's2', grade: 9, unit: '9. Sınıf · 3. Ünite: Akışkanlar', name: 'Liman Mahallesi', icon: '🌊', color: '#5AA9F0', theme: 'ocean', music: 'nacht',
      story: 'NEVTO: “Limanda dalgıç robotlar ve yük gemileri senin basınç hesaplarını bekliyor.”',
      games: ['diver', 'barge', 'quiz9f'] },
    { id: 's3', grade: 10, unit: '10. Sınıf · 1. Ünite: Kuvvet ve Hareket', name: 'Grafik Otoyolu', icon: '📈', color: '#A88BFF', theme: 'dusk', music: 'elise',
      story: 'NEVTO: “Gün batarken otoyoldaki araçlar yalnızca grafiklerle konuşuyor. Grafiği oku, grafiği sür!”',
      games: ['graphdrive', 'graphquiz'] },
    { id: 's4', grade: 10, unit: '10. Sınıf · 2. Ünite: Enerji', name: 'Enerji Vadisi', icon: '⚡', color: '#F2A33A', theme: 'forest', music: 'ode',
      story: 'NEVTO: “Vadideki rüzgâr türbinleri ve lunapark treni enerji uzmanı arıyor.”',
      games: ['coaster', 'sort10', 'quiz10e'] },
    { id: 's5', grade: 11, unit: '11. Sınıf · 1. Ünite: Kuvvet ve Hareket', name: 'Fırlatma Üssü', icon: '🚀', color: '#F06A6E', theme: 'space', music: 'mountain',
      story: 'NEVTO: “Kargo bırakma, top atışı, kızak ve viraj testleri… Newton burada olsaydı çok sevinirdi.”',
      games: ['drop', 'cannon', 'sled', 'curve', 'quiz11'] },
    { id: 's6', grade: 12, unit: '12. Sınıf · 1. Ünite: Kuvvet ve Hareket', name: 'Yörünge Kulesi', icon: '🛰️', color: '#6BD68A', theme: 'aurora', music: 'minuet',
      story: 'NEVTO: “Kutup ışıkları altında denge, kenetlenme ve dönme sistemleri onayını bekliyor.”',
      games: ['seesaw', 'dock', 'skater', 'quiz12t'] },
    { id: 's7', grade: 12, unit: '12. Sınıf · 2. Ünite: Enerji', name: 'Yay Atölyesi', icon: '🌀', color: '#F27FB2', theme: 'candy', music: 'prelude',
      story: 'NEVTO: “Son durak: yaylar, sürtünme ve verim. Burayı da geçersen İvmetropol’ün anahtarı senin!”',
      games: ['spring', 'quiz12y'] },
  ];

  /* ---------- Kazanım eşlemesi (öğretmen sayfası için) ---------- */
  MQ.OUTCOMES = {
    sort9: ['FİZ.9.2.1', 'FİZ.9.2.2', 'FİZ.9.2.7'],
    vector: ['FİZ.9.2.3', 'FİZ.9.2.4'],
    quiz9k: ['FİZ.9.2.1', 'FİZ.9.2.2', 'FİZ.9.2.4', 'FİZ.9.2.5', 'FİZ.9.2.6', 'FİZ.9.2.7'],
    diver: ['FİZ.9.3.2', 'FİZ.9.3.4'],
    barge: ['FİZ.9.3.5', 'FİZ.9.3.6'],
    quiz9f: ['FİZ.9.3.1', 'FİZ.9.3.2', 'FİZ.9.3.3', 'FİZ.9.3.4', 'FİZ.9.3.6', 'FİZ.9.3.7'],
    graphdrive: ['FİZ.10.1.1', 'FİZ.10.1.2', 'FİZ.10.1.3'],
    graphquiz: ['FİZ.10.1.1', 'FİZ.10.1.2', 'FİZ.10.1.3'],
    coaster: ['FİZ.10.2.2', 'FİZ.10.2.4'],
    sort10: ['FİZ.10.2.3', 'FİZ.10.2.5'],
    quiz10e: ['FİZ.10.2.1', 'FİZ.10.2.2', 'FİZ.10.2.3', 'FİZ.10.2.4', 'FİZ.10.2.5'],
    drop: ['FİZ.11.1.1', 'FİZ.11.1.3'],
    cannon: ['FİZ.11.1.3'],
    sled: ['FİZ.11.1.4', 'FİZ.11.1.5', 'FİZ.11.1.6', 'FİZ.11.1.7'],
    curve: ['FİZ.11.1.9', 'FİZ.11.1.10'],
    quiz11: ['FİZ.11.1.1', 'FİZ.11.1.4', 'FİZ.11.1.5', 'FİZ.11.1.6', 'FİZ.11.1.8', 'FİZ.11.1.9', 'FİZ.11.1.10'],
    seesaw: ['FİZ.12.1.1', 'FİZ.12.1.2'],
    dock: ['FİZ.12.1.3', 'FİZ.12.1.4'],
    skater: ['FİZ.12.1.5', 'FİZ.12.1.6'],
    quiz12t: ['FİZ.12.1.1', 'FİZ.12.1.2', 'FİZ.12.1.3', 'FİZ.12.1.4', 'FİZ.12.1.5', 'FİZ.12.1.6'],
    spring: ['FİZ.12.2.1', 'FİZ.12.2.2', 'FİZ.12.2.3', 'FİZ.12.2.4', 'FİZ.12.2.5', 'FİZ.12.2.6'],
    quiz12y: ['FİZ.12.2.2', 'FİZ.12.2.3', 'FİZ.12.2.4', 'FİZ.12.2.5', 'FİZ.12.2.6'],
  };

  /* ---------- Başarımlar ---------- */
  MQ.ACH = [
    { id: 'first', icon: '🎯', name: 'İlk Görev', desc: 'Herhangi bir görevi tamamla.' },
    { id: 'three', icon: '⭐', name: 'Üç Yıldız', desc: 'Bir görevde 3 yıldız al.' },
    { id: 'combo5', icon: '🔥', name: 'Isınıyoruz', desc: '5’li kombo yap.' },
    { id: 'combo10', icon: '☄️', name: 'Durdurulamaz', desc: '10’lu kombo yap.' },
    { id: 'flawless', icon: '💎', name: 'Kusursuz', desc: 'Bir görevi hiç ıskalamadan ve 3 yıldızla bitir.' },
    { id: 'explorer', icon: '🧭', name: 'Kâşif', desc: 'Yedi bölgenin hepsinde en az bir görev oyna.' },
    { id: 'g9', icon: '9️⃣', name: '9. Sınıf Ustası', desc: '9. sınıf bölgelerindeki tüm oyunlarda en az 1 yıldız al.' },
    { id: 'g10', icon: '🔟', name: '10. Sınıf Ustası', desc: '10. sınıf bölgelerindeki tüm oyunlarda en az 1 yıldız al.' },
    { id: 'g11', icon: '🚀', name: '11. Sınıf Ustası', desc: '11. sınıf bölgesindeki tüm oyunlarda en az 1 yıldız al.' },
    { id: 'g12', icon: '🛰️', name: '12. Sınıf Ustası', desc: '12. sınıf bölgelerindeki tüm oyunlarda en az 1 yıldız al.' },
    { id: 'arena', icon: '🏟️', name: 'Arena Gazisi', desc: 'Bir Arena turunu bitir.' },
    { id: 'arena3k', icon: '🏆', name: 'Arena Şampiyonu', desc: 'Arena’da 3.000 puanı geç.' },
    { id: 'stars50', icon: '🌟', name: 'Yıldız Koleksiyoncusu', desc: 'Toplam 50 yıldız topla.' },
    { id: 'marathon', icon: '🏃', name: 'Maratoncu', desc: '25 görev oyna.' },
  ];
})();
