# 🚀 دليل النشر - نظام حجز تذاكر النيروز

## 📋 متطلبات النشر

### البيئة المطلوبة:
- Node.js 18.0.0+
- npm 8.0.0+
- حساب Supabase
- حساب Vercel (موصى به)

## 🔧 إعداد قاعدة البيانات

### 1. إنشاء مشروع Supabase
1. اذهب إلى [supabase.com](https://supabase.com)
2. أنشئ حساب جديد أو سجل دخول
3. أنشئ مشروع جديد
4. احفظ URL و API Keys

### 2. تنفيذ SQL Scripts
1. اذهب إلى SQL Editor في Supabase
2. انسخ محتوى `scripts/create-tables.sql`
3. نفذ الكود
4. تأكد من إنشاء جميع الجداول

### 3. إعداد RLS (Row Level Security)
\`\`\`sql
-- تفعيل RLS للجداول الحساسة
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_seats ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- إضافة سياسات الأمان (حسب الحاجة)
\`\`\`

## 🌐 النشر على Vercel

### 1. ربط المشروع بـ GitHub
\`\`\`bash
git add .
git commit -m "Initial commit"
git push origin main
\`\`\`

### 2. إعداد Vercel
1. اذهب إلى [vercel.com](https://vercel.com)
2. ربط حساب GitHub
3. استيراد المشروع
4. إعداد متغيرات البيئة:

\`\`\`env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
\`\`\`

### 3. النشر
\`\`\`bash
# تلقائياً عند push إلى main
git push origin main

# أو يدوياً
vercel --prod
\`\`\`

## 🐳 النشر باستخدام Docker

### 1. إنشاء Dockerfile
\`\`\`dockerfile
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN npm run build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public

COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000

CMD ["node", "server.js"]
\`\`\`

### 2. بناء وتشغيل الحاوية
\`\`\`bash
# بناء الصورة
docker build -t nowruz-booking .

# تشغيل الحاوية
docker run -p 3000:3000 --env-file .env.local nowruz-booking
\`\`\`

## ☁️ النشر على خدمات أخرى

### Netlify
1. ربط المشروع بـ GitHub
2. إعداد Build Command: `npm run build`
3. إعداد Publish Directory: `.next`
4. إضافة متغيرات البيئة

### Railway
\`\`\`bash
# تثبيت Railway CLI
npm install -g @railway/cli

# تسجيل الدخول
railway login

# إنشاء مشروع جديد
railway init

# نشر المشروع
railway up
\`\`\`

## 🔒 إعدادات الأمان

### 1. متغيرات البيئة
\`\`\`env
# الإنتاج
NODE_ENV=production

# قاعدة البيانات
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# كلمة مرور الإدارة (يفضل تغييرها)
ADMIN_PASSWORD=your-secure-password

# مفاتيح التشفير (اختيارية)
ENCRYPTION_KEY=your-encryption-key
JWT_SECRET=your-jwt-secret
\`\`\`

### 2. إعدادات CORS
في Supabase Dashboard:
\`\`\`
Authentication > Settings > Site URL
أضف: https://your-domain.com
\`\`\`

### 3. إعدادات الأمان
\`\`\`javascript
// next.config.mjs
const nextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
        ],
      },
    ]
  },
}
\`\`\`

## 📊 مراقبة الأداء

### 1. Vercel Analytics
\`\`\`bash
npm install @vercel/analytics
\`\`\`

### 2. Sentry (لتتبع الأخطاء)
\`\`\`bash
npm install @sentry/nextjs
\`\`\`

### 3. Google Analytics
\`\`\`javascript
// في _app.tsx أو layout.tsx
import { GoogleAnalytics } from '@next/third-parties/google'

export default function RootLayout({ children }) {
  return (
    <html>
      <body>{children}</body>
      <GoogleAnalytics gaId="GA_MEASUREMENT_ID" />
    </html>
  )
}
\`\`\`

## 🔄 CI/CD Pipeline

### GitHub Actions
\`\`\`yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run tests
      run: npm test
    
    - name: Build project
      run: npm run build
    
    - name: Deploy to Vercel
      uses: amondnet/vercel-action@v20
      with:
        vercel-token: ${{ secrets.VERCEL_TOKEN }}
        vercel-org-id: ${{ secrets.ORG_ID }}
        vercel-project-id: ${{ secrets.PROJECT_ID }}
        vercel-args: '--prod'
\`\`\`

## 🚨 استكشاف الأخطاء

### مشاكل شائعة:

#### 1. خطأ في الاتصال بقاعدة البيانات
\`\`\`bash
# تحقق من متغيرات البيئة
echo $NEXT_PUBLIC_SUPABASE_URL
echo $NEXT_PUBLIC_SUPABASE_ANON_KEY
\`\`\`

#### 2. مشاكل البناء
\`\`\`bash
# مسح cache
npm run clean
rm -rf .next
npm install
npm run build
\`\`\`

#### 3. مشاكل الأذونات
\`\`\`sql
-- في Supabase SQL Editor
SELECT * FROM auth.users;
-- تحقق من إعدادات RLS
\`\`\`

## 📈 تحسين الأداء

### 1. تحسين الصور
\`\`\`javascript
// next.config.mjs
const nextConfig = {
  images: {
    formats: ['image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
  },
}
\`\`\`

### 2. تحسين الخطوط
\`\`\`javascript
// في layout.tsx
import { Inter } from 'next/font/google'

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
})
\`\`\`

### 3. Code Splitting
\`\`\`javascript
// تحميل المكونات بشكل تدريجي
const AdminPanel = dynamic(() => import('./AdminPanel'), {
  loading: () => <p>Loading...</p>,
})
\`\`\`

## 📞 الدعم

إذا واجهت مشاكل في النشر:

1. تحقق من [الوثائق](README.md)
2. ابحث في [Issues](https://github.com/your-username/nowruz-booking-system/issues)
3. أنشئ issue جديد مع تفاصيل المشكلة
4. تواصل معنا: deployment@nowruz-booking.com

---

**نشر موفق! 🚀**
