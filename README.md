# UtasRasa — Vercel + Supabase

## Isi
- `index.html`: generator UtasRasa asli yang dibungkus login dan aktivasi.
- `auth.js`, `public-config.js`: login client dan konfigurasi publik.
- `api/`: validasi lisensi, redeem, pembuatan kode admin, revoke.
- `supabase/redeem-function.sql`: fungsi SQL aktivasi kode secara atomik.

## Environment Variables di Vercel
Set pada Project → Settings → Environment Variables (Production, Preview, Development):
- `SUPABASE_URL` = `https://rrxmamysmfhlplstewcp.supabase.co`
- `SUPABASE_SERVICE_ROLE_KEY` = service_role secret dari Supabase → Project Settings → API Keys. Jangan pernah memasukkan key ini ke file publik.
- `ADMIN_EMAILS` = email akun admin yang dipisahkan koma.

## Supabase
1. Pastikan tabel bernama `public.access_codes` dan `public.licenses` (plural licenses).
2. Pastikan kolom yang dipakai tersedia:
   - access_codes: `user_id uuid`, `status text`, `code_hash text`, `created_at timestamptz`, `redeemed_at timestamptz`, `created_by uuid`
   - licenses: `user_id uuid`, `status text`, `code_hash text`, `plan text`, `created_at timestamptz`, `redeemed_at timestamptz`, `created_by uuid`
3. Jalankan isi `supabase/redeem-function.sql` di SQL Editor.
4. Pastikan RLS tidak menghalangi akses service role (service role bypasses RLS).

## Deploy
Upload seluruh isi folder ini ke repository GitHub, lalu import repository ke Vercel. Jangan hanya upload index.html.
Deploy update UtasRasa
