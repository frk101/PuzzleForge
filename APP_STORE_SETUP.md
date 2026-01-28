# Apple App Store'a Privacy Policy Ekleme Rehberi

## 1. GitHub'da Privacy Policy'yi Yayınlama

### Adım 1: Repository'yi GitHub'a Push Edin
```bash
git add privacy-policy.html
git commit -m "Add privacy policy for App Store"
git push origin main
```

### Adım 2: GitHub Pages'i Aktifleştirin

1. GitHub repository'nize gidin
2. **Settings** (Ayarlar) sekmesine tıklayın
3. Sol menüden **Pages** seçeneğine tıklayın
4. **Source** bölümünden:
   - "Deploy from a branch" seçin
   - Branch: **main** seçin
   - Folder: **/ (root)** seçin
5. **Save** butonuna tıklayın

### Adım 3: URL'nizi Alın

Birkaç dakika sonra (genellikle 1-2 dakika), privacy policy sayfanız şu URL'de yayınlanacak:

```
https://[kullanıcı-adınız].github.io/[repo-adı]/privacy-policy.html
```

**Örnek:**
```
https://farukalbayrak.github.io/PuzzleForge/privacy-policy.html
```

⚠️ **Not:** URL'nin çalıştığını kontrol edin. Tarayıcıda açıp sayfanın göründüğünden emin olun.

---

## 2. App Store Connect'te Privacy Policy Ekleme

### Adım 1: App Store Connect'e Giriş Yapın

1. [App Store Connect](https://appstoreconnect.apple.com) adresine gidin
2. Apple Developer hesabınızla giriş yapın

### Adım 2: Uygulamanızı Seçin

1. **My Apps** (Uygulamalarım) bölümüne gidin
2. PuzzleForge uygulamanızı seçin
   - Eğer henüz oluşturmadıysanız, **+** butonuna tıklayıp yeni uygulama oluşturun

### Adım 3: App Privacy (Uygulama Gizliliği) Bölümüne Gidin

1. Sol menüden **App Privacy** (Uygulama Gizliliği) seçeneğine tıklayın
2. Veya **App Information** (Uygulama Bilgileri) > **Privacy Policy URL** bölümüne gidin

### Adım 4: Privacy Policy URL'sini Ekleyin

**Yöntem 1: App Information'dan**
1. **App Information** sekmesine gidin
2. **Privacy Policy URL** alanını bulun
3. GitHub Pages URL'nizi yapıştırın:
   ```
   https://[kullanıcı-adınız].github.io/[repo-adı]/privacy-policy.html
   ```
4. **Save** (Kaydet) butonuna tıklayın

**Yöntem 2: App Privacy'dan**
1. **App Privacy** sekmesine gidin
2. **Privacy Policy URL** bölümünü bulun
3. URL'nizi girin
4. Kaydedin

### Adım 5: Privacy Practices (Gizlilik Uygulamaları) Doldurun

Apple, uygulamanızın hangi verileri topladığını bilmek ister:

1. **Data Types** (Veri Türleri) bölümüne gidin
2. Uygulamanızın topladığı veri türlerini seçin:
   - ✅ **Photos or Videos** (Fotoğraflar veya Videolar)
     - Purpose: App Functionality (Uygulama İşlevselliği)
     - Linked to User: No (Kullanıcıya bağlı değil)
     - Used for Tracking: No (Takip için kullanılmıyor)

3. Her veri türü için detayları doldurun
4. **Save** butonuna tıklayın

---

## 3. Submission (Gönderim) Sırasında

### App Review Information (Uygulama İnceleme Bilgileri)

1. **App Store** sekmesine gidin
2. Yeni bir versiyon hazırlayın (1.0.0)
3. **App Review Information** bölümünde:
   - Privacy Policy URL'nizin doğru olduğundan emin olun
   - Test kullanıcı bilgileri varsa ekleyin

### Submit for Review (İnceleme için Gönder)

1. Tüm bilgileri doldurduktan sonra
2. **Submit for Review** (İnceleme için Gönder) butonuna tıklayın
3. Apple, privacy policy URL'nizi kontrol edecek

---

## 4. Önemli Notlar

### ✅ URL Gereksinimleri

- URL **HTTPS** ile başlamalı (GitHub Pages otomatik sağlar)
- URL **erişilebilir** olmalı (herkese açık)
- Sayfa **İngilizce veya uygulamanın yayınlandığı dillerde** olmalı
- Sayfa **mobil uyumlu** olmalı (bizim sayfa zaten öyle)

### ⚠️ Yaygın Hatalar

1. **URL çalışmıyor:** GitHub Pages'in aktifleşmesi için birkaç dakika bekleyin
2. **404 Hatası:** Dosya yolunu kontrol edin (`/privacy-policy.html`)
3. **HTTPS yok:** GitHub Pages otomatik HTTPS sağlar, başka hosting kullanıyorsanız SSL sertifikası gerekir

### 🔍 URL'yi Test Etme

Tarayıcıda şu komutu çalıştırın:
```bash
curl -I https://[kullanıcı-adınız].github.io/[repo-adı]/privacy-policy.html
```

200 OK yanıtı almalısınız.

---

## 5. Alternatif: Başka Bir Hosting Kullanma

GitHub Pages yerine başka bir hosting kullanmak isterseniz:

- **Netlify:** Ücretsiz, otomatik HTTPS
- **Vercel:** Ücretsiz, hızlı
- **GitHub Pages:** Ücretsiz, kolay (önerilen)

---

## 6. Yardım ve Destek

Sorun yaşarsanız:
- [Apple App Store Connect Desteği](https://developer.apple.com/contact/)
- [GitHub Pages Dokümantasyonu](https://docs.github.com/en/pages)

---

## Hızlı Kontrol Listesi

- [ ] Privacy policy HTML dosyası GitHub'da
- [ ] GitHub Pages aktif
- [ ] URL çalışıyor (tarayıcıda test edildi)
- [ ] App Store Connect'te URL eklendi
- [ ] Privacy practices dolduruldu
- [ ] Uygulama gönderime hazır

**Başarılar! 🚀**
