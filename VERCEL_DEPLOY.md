# Vercel Deployment Guide for Flowbox.ai

Bu dosya, Flowbox.ai projesini Vercel'e deploy etmek için gereken adımları içerir.

## 📋 Ön Gereksinimler

1. Vercel hesabı ([vercel.com](https://vercel.com))
2. Vercel CLI (opsiyonel)
3. GitHub repository'ye push edilmiş kod

## 🚀 Deployment Adımları

### Yöntem 1: Vercel Dashboard Üzerinden

1. **Vercel'e giriş yapın**
   - [vercel.com](https://vercel.com) adresine gidin
   - GitHub hesabınızla giriş yapın

2. **Yeni Proje Oluşturun**
   - "Add New..." → "Project" seçin
   - GitHub repository'nizi seçin: `gokhandemirci1/flowvox`

3. **Proje Ayarları**
   - Framework Preset: "Other"
   - Root Directory: `./` (projenin kök dizini)
   - Build Command: (boş bırakın)
   - Output Directory: (boş bırakın)

4. **Environment Variables Ekleme** (Önemli!)
   - Settings → Environment Variables bölümüne gidin
   - Şu değişkeni ekleyin:
     - **Name**: `SECRET_KEY`
     - **Value**: Güvenli bir random string (örnek: `openssl rand -hex 32` ile oluşturabilirsiniz)

5. **Deploy Et**
   - "Deploy" butonuna tıklayın
   - Deployment tamamlandığında URL'nizi alacaksınız

### Yöntem 2: Vercel CLI ile

1. **Vercel CLI'yi yükleyin**
   ```bash
   npm install -g vercel
   ```

2. **Vercel'e giriş yapın**
   ```bash
   vercel login
   ```

3. **Projeyi deploy edin**
   ```bash
   vercel
   ```

4. **Production'a deploy edin**
   ```bash
   vercel --prod
   ```

## ⚙️ Önemli Notlar

### Database (SQLite)

- Vercel serverless functions'ta SQLite `/tmp` dizininde saklanır
- Her function invocation'da veritabanı yeni bir instance olabilir
- **Production için öneri**: PostgreSQL veya başka bir cloud database kullanın
- Vercel Postgres, Supabase, Neon gibi servisler kullanabilirsiniz

### Environment Variables

Production'da şu environment variable'ları ayarlayın:

- `SECRET_KEY`: JWT token'lar için güvenli bir secret key
- `DATABASE_URL`: (Opsiyonel) PostgreSQL gibi bir database URL'si

### CORS Ayarları

Production'da CORS ayarlarını güncelleyin:
- `backend/app.py` dosyasında `allow_origins=["*"]` yerine gerçek domain'inizi ekleyin

## 🔧 Troubleshooting

### Database Sorunları

Eğer veritabanı sorunları yaşıyorsanız:

1. `/tmp` dizininin yazılabilir olduğundan emin olun
2. Her invocation'da veritabanı başlatılıyor olabilir - lazy loading kullanılıyor
3. Production için cloud database kullanmayı düşünün

### Import Hataları

Eğer import hataları alıyorsanız:

1. `api/index.py` dosyasındaki path'leri kontrol edin
2. `sys.path` ayarlarının doğru olduğundan emin olun

### Build Hataları

Build hataları alıyorsanız:

1. `requirements.txt` dosyasındaki tüm bağımlılıkların mevcut olduğundan emin olun
2. Python versiyonunun uyumlu olduğundan emin olun (3.9)

## 📱 Post-Deployment

Deployment sonrası:

1. URL'nizi kontrol edin: `https://your-project.vercel.app`
2. Admin login sayfasını test edin: `https://your-project.vercel.app/admin-login`
3. Appointment formunu test edin: `https://your-project.vercel.app/appointment`

## 🔄 Continuous Deployment

Vercel otomatik olarak GitHub repository'nizdeki her push'u deploy edecektir:
- `main` branch'ine yapılan push'lar production'a deploy edilir
- Diğer branch'ler preview deployment'lar oluşturur

---

**Not**: İlk deployment biraz zaman alabilir çünkü tüm bağımlılıklar yüklenir.

