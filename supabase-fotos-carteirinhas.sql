-- Execute no SQL Editor do Supabase depois de habilitar Firebase em
-- Authentication > Third-Party Auth e criar o bucket privado fotos-carteirinhas.
-- Este projeto usa Firebase Auth; não usa Supabase Auth para login.

create policy "Membro pode ver a própria foto da carteirinha"
on storage.objects
for select
to public
using (
  bucket_id = 'fotos-carteirinhas'
  and (select auth.jwt() ->> 'iss') = 'https://securetoken.google.com/gen-lang-client-0898959005'
  and (select auth.jwt() ->> 'aud') = 'gen-lang-client-0898959005'
  and (storage.foldername(name))[1] = (select auth.jwt() ->> 'sub')
);

create policy "Membro pode enviar a própria foto da carteirinha"
on storage.objects
for insert
to public
with check (
  bucket_id = 'fotos-carteirinhas'
  and (select auth.jwt() ->> 'iss') = 'https://securetoken.google.com/gen-lang-client-0898959005'
  and (select auth.jwt() ->> 'aud') = 'gen-lang-client-0898959005'
  and (storage.foldername(name))[1] = (select auth.jwt() ->> 'sub')
);

create policy "Membro pode apagar somente a própria foto da carteirinha"
on storage.objects
for delete
to public
using (
  bucket_id = 'fotos-carteirinhas'
  and (select auth.jwt() ->> 'iss') = 'https://securetoken.google.com/gen-lang-client-0898959005'
  and (select auth.jwt() ->> 'aud') = 'gen-lang-client-0898959005'
  and (storage.foldername(name))[1] = (select auth.jwt() ->> 'sub')
);
