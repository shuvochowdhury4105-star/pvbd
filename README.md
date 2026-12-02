# সহজ ডিপ্লয় (লোকালে কিছু ইনস্টল না করে)
Build command-এ ডেটাবেস টেবিল তৈরি ও সিড নিজে থেকেই চলে। শুধু DATABASE_URL ঠিক থাকলেই হবে।

# Pure Vision BD — Hostinger (Business) ডিপ্লয়

## ১. লোকালে একবার
1. `cp .env.example .env` এবং DATABASE_URL বসান (লোকাল MySQL)।
2. `npm install && npx prisma migrate dev --name init` — migrations ফোল্ডার তৈরি হবে, সেটা git-এ কমিট করুন।
3. `npm run seed && npm run dev`।

## ২. Hostinger (hPanel)
1. **Databases → MySQL Databases:** নতুন ডেটাবেস ও ইউজার বানান। DATABASE_URL হবে `mysql://USER:PASS@localhost:3306/DBNAME` (একই সার্ভারে হলে host = localhost)।
2. কোড GitHub-এ পুশ করুন (প্রাইভেট রিপো চলবে)।
3. **Websites → Add website → Node.js Apps:** GitHub রিপো ইমপোর্ট করুন, Node 20+ বেছে নিন।
4. **Environment variables:** DATABASE_URL ও SESSION_SECRET দিন।
5. Build command: `npm run build` (এতে prisma migrate deploy চলে)। Deploy চাপুন।
6. SSH দিয়ে একবার `npm run seed` চালান।
7. ডোমেইন কানেক্ট করুন, SSL চালু আছে কি দেখুন।
8. hPanel → Backups: দৈনিক ব্যাকআপ চালু আছে কি এবং রিস্টোর কাজ করে কি টেস্ট করুন।

## নোট
- অ্যাপ ট্র্যাফিক না পেলে বন্ধ হয়ে যায়, তাই সেশন/রেট-লিমিট/idempotency ডেটাবেসে রাখা হবে।
- GTM ID ও Meta ভেরিফিকেশন টোকেন `Setting` টেবিলে (পরে অ্যাডমিন থেকে এডিট)।
