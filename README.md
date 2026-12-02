# AURVIK 1.0 — protótipo inicial

Protótipo PWA responsivo em português, com identidade premium esportiva (preto, grafite e verde).

## O que funciona nesta versão
- Navegação entre Início, Treinos, Evolução e Perfil.
- Cadastro local de perfil.
- Registro de peso e medidas corporais.
- Registro de treinos.
- Resumo na tela inicial.
- Persistência local no navegador (`localStorage`).
- Manifest e service worker para instalação PWA quando servido por HTTPS/localhost.

## Limitações importantes
Esta é uma versão de protótipo para validação de interface e fluxo. Os dados ficam somente no navegador/dispositivo atual. Não há autenticação real, sincronização, contas multiusuário, integração Google/Apple, análise por IA, nem assinatura/pagamentos. Não use este protótipo para guardar informações sensíveis ou como serviço público.

## Como testar
1. Descompacte a pasta.
2. Sirva os arquivos por um servidor local ou hospedagem HTTPS.
3. Abra `index.html` em um navegador moderno. Para testar instalação/offline, use HTTPS ou localhost.
4. No iPhone, abra o endereço no Safari e use Compartilhar > Adicionar à Tela de Início.

## Próxima etapa para lançamento multiusuário
- Criar projeto Supabase.
- Configurar autenticação por e-mail e provedores Google/Apple.
- Criar tabelas para profiles, weight_entries, body_measurements e workouts.
- Habilitar Row Level Security e políticas para que cada usuário só acesse seus próprios dados.
- Migrar persistência local para banco remoto com sincronização.
- Configurar domínio, HTTPS, backups, política de privacidade e termos.
- Só então abrir cadastro público.

## Estrutura
- `index.html` — telas e formulários.
- `styles.css` — identidade visual responsiva.
- `app.js` — navegação e lógica local.
- `manifest.webmanifest` — metadados PWA.
- `sw.js` — cache básico offline.
- `assets/icon.svg` — ícone.
