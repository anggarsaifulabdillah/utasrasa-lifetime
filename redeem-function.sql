
-- Jalankan di Supabase SQL Editor setelah memastikan tabel public.access_codes
-- dan public.licenses sudah ada. Fungsi ini mengunci kode agar tidak bisa
-- diaktifkan dua akun secara bersamaan.
create or replace function public.redeem_utasrasa_code(p_user_id uuid, p_code_hash text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code public.access_codes%rowtype;
  v_existing uuid;
begin
  select user_id into v_existing
  from public.licenses
  where user_id = p_user_id and status = 'active'
  limit 1;

  if v_existing is not null then
    return jsonb_build_object('success', false, 'message', 'Akun ini sudah memiliki lisensi aktif.');
  end if;

  select * into v_code
  from public.access_codes
  where code_hash = p_code_hash
  for update;

  if not found or v_code.status <> 'active' or v_code.redeemed_at is not null then
    return jsonb_build_object('success', false, 'message', 'Kode tidak valid, sudah digunakan, atau dinonaktifkan.');
  end if;

  update public.access_codes
  set user_id = p_user_id, status = 'redeemed', redeemed_at = now()
  where code_hash = p_code_hash;

  insert into public.licenses (user_id, status, code_hash, plan, created_at, redeemed_at, created_by)
  values (p_user_id, 'active', p_code_hash, 'lifetime', now(), now(), v_code.created_by);

  return jsonb_build_object('success', true, 'message', 'Lisensi lifetime aktif.');
end;
$$;

revoke all on function public.redeem_utasrasa_code(uuid,text) from public, anon, authenticated;
grant execute on function public.redeem_utasrasa_code(uuid,text) to service_role;
