# 🖊 قلم — أداة التاجر الذكي

## خطوات الرفع على Vercel

### 1. Environment Variables (أضفها في Vercel)
| الاسم | القيمة |
|---|---|
| `GROQ_API_KEY` | من console.groq.com |
| `REPLICATE_API_TOKEN` | من replicate.com/account/api-tokens |
| `GUMROAD_PRODUCT_ID` | ID منتجك في Gumroad |
| `INTERNAL_SECRET` | أي نص عشوائي طويل |

### 2. للاختبار بدون Gumroad
أضف: `TEST_MODE=true`
ثم استخدم: `QALAM-TEST-2025` كـ license key
