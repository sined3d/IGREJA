# Configuração das fotos das carteirinhas

O app continua usando Firebase Authentication para login e Firestore para os cadastros. O Supabase é usado somente para guardar as imagens no bucket privado `fotos-carteirinhas`.

## 1. Configurar a integração Firebase no Supabase

1. No painel do Supabase, abra **Authentication**.
2. Procure **Third-Party Auth** (ou **Third-party providers**) e escolha **Firebase**.
3. Informe o Project ID do Firebase: `gen-lang-client-0898959005`.
4. Salve/ative a integração.

Não é necessário ativar login do Supabase nem migrar os membros. O login continua sendo pelo Google/Firebase como já funciona no aplicativo.

## 2. Criar as permissões do bucket

1. Confirme que o bucket `fotos-carteirinhas` existe e está **Private**.
2. Abra **SQL Editor** no Supabase.
3. Abra o arquivo `supabase-fotos-carteirinhas.sql` deste ZIP, copie todo o conteúdo e execute.

As regras conferem o emissor e o projeto do token Firebase e limitam leitura, envio e exclusão à pasta cujo nome é o UID do próprio membro. Não crie políticas públicas adicionais para esse bucket.

## 3. Configurar as variáveis do app

Na pasta principal do projeto, crie um arquivo chamado `.env.local` (não publique esse arquivo no GitHub) com:

```env
VITE_SUPABASE_URL=https://wpfqiytsacreephlclxj.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=COLE_AQUI_SUA_PUBLISHABLE_KEY
```

Use a **Publishable key** que aparece em Settings > API Keys. Nunca use `Secret key` ou `service_role` no navegador, no código ou no GitHub.

Se o aplicativo for publicado pelo GitHub Actions, abra o repositório no GitHub e vá a **Settings > Secrets and variables > Actions**. Crie a variável `VITE_SUPABASE_URL` com a URL acima e o secret `VITE_SUPABASE_PUBLISHABLE_KEY` com sua Publishable key. O workflow deste ZIP já lê esses dois valores durante o build. Não coloque `.env.local` nem chaves em um commit.

## 4. Como funciona

- O membro seleciona JPG, PNG ou WEBP.
- O app redimensiona a imagem para até 900 px e converte para JPEG, com limite final de 2 MB.
- O arquivo é enviado para `UID/horario.jpg` no bucket privado.
- O Firestore guarda somente o caminho do arquivo em `photoUrl`.
- A carteirinha solicita um link temporário de 24 horas para mostrar a foto.

## 5. Instalação e teste

Instale as dependências do projeto com `npm install`, configure as variáveis acima e execute `npm run build` para verificar. Depois faça login com uma conta de membro, escolha uma foto na área Carteirinha & Ficha e clique em salvar.

O plano Free tem limites de armazenamento e tráfego. O uso acima dos limites ou mudanças de plano/recursos podem gerar custos; mantenha o projeto no Free e acompanhe Usage no painel.

## Limites do plano gratuito

No plano Free, a página oficial de preços informa 1 GB de armazenamento de arquivos, 5 GB de tráfego de saída e 50.000 usuários ativos de terceiros incluídos. Projetos Free podem ser pausados após uma semana de inatividade. Mantenha o projeto no Free e acompanhe **Usage**; não faça upgrade nem habilite recursos pagos. Consulte: https://supabase.com/pricing
