# BOOM — React PWA

Oyun tarzı görsel geri sayım: React + JavaScript (JSX), Vite, CSS, Web Audio API, Canvas.

## Geliştirme
Node.js 20+ önerilir.
```sh
npm install
npm run dev
```
Terminalde gösterilen localhost adresini aç. Geliştirme modunda service worker kapalıdır.

## PWA ve çevrimdışı test
```sh
npm run build
npm run preview
```
Preview adresini aç (genellikle http://localhost:4173). İlk yüklemede servis çalışanının kurulması için internet bağlantısı gerekir. Ardından çevrimdışı test edebilirsin. Dağıtım için `dist/` klasörünü HTTPS üzerinden yayınla. Vercel/Netlify: build `npm run build`, output `dist`.

Android: Chrome menüsünden uygulamayı yükle; iOS: Safari > Paylaş > Ana Ekrana Ekle. Kurulum menüsü tarayıcıya göre değişebilir.

Sayaç ekran açıkken çalışacak şekilde tasarlanmıştır. Wake Lock desteklenirse ekranı açık tutmaya çalışır. Arka planda veya kilit ekranında ses ve zamanında animasyon garanti değildir. Ses başlatma düğmesiyle etkinleştirilir; telefonun sessiz modu ve tarayıcı politikaları etkileyebilir. Hareket azaltma tercihi desteklenir. Görsel ve ses efektleri tamamen sanaldır; harici donanım bağlantısı yoktur.

## GitHub Pages ile yayınlama

1. GitHub'da boş ve public bir `boom` repository oluşturun.
2. Bu klasörün içeriğini (gizli `.github` ve `.gitignore` dahil) main dalına gönderin. ZIP dosyasının kendisini yüklemeyin.
3. Repository Settings → Pages → Build and deployment → Source → GitHub Actions seçin.
4. Actions → Deploy BOOM to GitHub Pages → Run workflow → main → Run workflow. İlk push başarılı olduysa tekrar çalıştırmak gerekmez.
5. Yayın adresi Settings → Pages bölümünde görünür. Örnek: https://KULLANICI_ADI.github.io/boom/.
6. Sonraki main push'ları otomatik yayınlanır.

`base: './'` ve göreli manifest/service worker yolları proje alt dizinlerini destekler. Kilit dosyası yoksa workflow `npm install` kullanır.
