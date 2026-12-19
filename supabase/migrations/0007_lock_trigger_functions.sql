-- These run only as database triggers; nobody should be able to call them through the API.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.push_new_answer() from public, anon, authenticated;
