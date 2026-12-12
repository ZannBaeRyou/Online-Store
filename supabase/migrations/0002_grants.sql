-- Explicit schema & table grants for anon, authenticated, and service_role
-- (RLS policies still enforce row-level and admin-only restrictions)

grant usage on schema public to anon, authenticated, service_role;

grant select on public.brands, public.categories, public.products to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.cart_items to authenticated;
grant select on public.orders, public.order_items to authenticated;

-- Admin writes go through authenticated session + RLS is_admin()
grant insert, update, delete on public.brands, public.categories, public.products to authenticated;
grant update on public.orders to authenticated;

grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on function public.create_order_from_cart(uuid, jsonb) to service_role;
grant execute on function public.reserve_stock(uuid) to service_role;
