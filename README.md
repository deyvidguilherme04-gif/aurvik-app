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
- `icon.svg` — ícone.

## NUTRI — medidas educativas (preview)
- Os sete dias e quatro refeições permanecem; cada ingrediente tem uma medida de referência em gramas (parte comestível, no preparo indicado). Vegetais sem amido ficam à vontade conforme a saciedade, sem serem tratados como zero caloria. Raízes, tubérculos e milho são fontes de carboidratos; azeites e molhos devem ser medidos separadamente.
- A seleção de objetivo altera os exemplos e orientações: hipertrofia ilustra duas medidas de carboidrato, recomposição duas medidas de fontes proteicas; manutenção e emagrecimento preservam referências sem restrição automática. Não há prescrição, meta de porção, cálculo energético individual, equivalência nutricional completa de substituições ou integração IA.
- Preserva estrutura das refeições, chaves locais de checklist, compras e diário. Nenhuma coleta remota, autenticação, cobrança ou dependência. Medidas caseiras variam; pese o alimento real. Valores não verificados individualmente são exemplos aproximados; a base e os cardápios precisam de validação por nutricionista antes de uso individual/comercial. Não indicado para menores, gestantes ou condições clínicas sem orientação profissional.
- Referências: [Guia Alimentar — Ministério da Saúde](https://www.gov.br/saude/pt-br/composicao/saps/ecv/publicacoes/guia-alimentar-para-populacao-brasileira/@@download/file), [TBCA](https://www.tbca.net.br/) (arroz branco cozido BRC0018A: colher sopa cheia 20 g; feijão carioca metade grão/metade caldo BRC0001T: concha rasa 80 g; peito de frango BRC0997F: porção média 100 g; aveia em flocos finos: colher sopa cheia 15 g). O tamanho de um filé e as demais medidas ilustrativas não são padronizados.
- Testes: `node --check preview2.js`, `node --check sw.js`, `node tests/nutri-portions.test.cjs` (DOM simulado, 28 combinações objetivo/dia, 112 refeições; verifica conversões, categorias, preservação do diário e eventos dos checklists). Teste visual real não executado: Chromium indisponível no ambiente. Validar Safari/iOS e demais navegadores antes do beta.

### NUTRI — variedade por objetivo
- Quatro cardápios semanais próprios, com 28 combinações por objetivo (112 sugestões ao todo). A descrição e as medidas são geradas da mesma lista de ingredientes. Os cafés da manhã variam entre sete combinações em cada objetivo (cuscuz em no máximo um café por semana); almoços, lanches e jantares também mudam.
- Cardápios ilustrativos, não classificações de alimentos permitidos/proibidos nem prescrição energética. Permanecem as medidas de referência, a orientação para vegetais sem amido e moderação de azeite/molhos. Novas medidas são aproximações educativas, sujeitas à validação nutricional. Referência: Guia Alimentar do Ministério da Saúde, capítulo 4, exemplos e recomendações de variedade nas refeições.
- Lista de compras ampliada com os novos alimentos; as chaves antigas são preservadas, assim como o diário e a marcação por dia/objetivo/horário. As marcações antigas representam horários concluídos, não atestam que a nova sugestão foi consumida.
- Testes: `node tests/nutri-portions.test.cjs` verifica 112 horários, quatro combinações de ingredientes diferentes em cada dia/horário, sete cafés variados por objetivo, correspondência entre nome e medidas, e persistência simulada. Validação visual em navegador real e validação por nutricionista ainda pendentes.

### NUTRI — substituições individuais gratuitas (preview)
- Primeiro catálogo: 18 alimentos em quatro grupos (carboidratos, frutas, leguminosas e fontes proteicas animais). Cada opção usa a variedade/preparo indicado na [TACO 4ª edição, tabela 1](https://nepa.unicamp.br/wp-content/uploads/sites/27/2023/10/taco_4_edicao_ampliada_e_revisada.pdf), por 100 g comestíveis; traços são arredondados a zero para a estimativa. Outros ingredientes não oferecem troca calculada nesta etapa.
- Para uma medida ilustrativa original, calcula a massa alternativa pela razão das concentrações de carboidrato (frutas e amidos) ou proteína (leguminosas e fontes animais), arredonda ao grama e estima kcal, proteína, carboidratos totais e gordura. Compara os dois valores; não equipara energia, fibras, micronutrientes, sódio ou alergênicos. O preparo, as marcas, a variedade, os ingredientes adicionais e a tolerância modificam os resultados. Não prescreve quantidades de consumo nem calcula metas individuais. Validação por nutricionista necessária antes do piloto.
- As substituições usam o novo campo local `mealPlan.substitutions`, isolado por data/objetivo/refeição/ingrediente original; voltar à opção original remove a troca. Não altera o diário, as compras, as marcações, as metas ou os cardápios base. A lista de compras continua genérica, não é gerada das trocas; despensa futura. Nenhuma IA, dependência externa nova, serviço pago ou coleta remota.
- Testes: `node --test tests/*.cjs` cobre cálculos, grupos, opções inválidas, reversão, preservação de dados e renderização. Validar também no Safari/iOS antes do piloto.
- Tentativa de teste visual local: Playwright disponível, mas o executável Chromium real (`/usr/lib/chromium/chromium`) não está instalado. A validação visual e interativa nos navegadores permanece pendente; não confundir testes DOM simulados com uso real.


### NUTRI — Minha despensa e montagem inteligente local (preview 18/12/2026)
- Novo catálogo de 49 alimentos (11 novos itens), busca sem acentos, aliases regionais e filtro por categoria. Inclui pão francês, minas frescal, ricota, queijo prato, requeijão, inhame, feijão-verde, goiaba, abacaxi, melancia e café; coalho e muçarela agora oferecem trocas calculadas dentro do grupo de queijos. As trocas continuam gratuitas; não são equivalências completas.
- Duas seleções independentes: Minha despensa (o que tenho) e Meus hábitos (o que costumo comer). A montagem local de seis tipos de refeição só utiliza os ingredientes selecionados. Dentro da despensa, prioriza hábitos quando também estão disponíveis. Permite variar, adicionar/remover ingredientes e salvar até 30 ideias. Alimentos próprios podem ser cadastrados, categorizados ou mantidos sem classificação; não são inferidos valores nutricionais. Ingredientes não classificados podem ser adicionados manualmente à ideia.
- A estimativa exige peso real informado pelo usuário, descrição de preparo e composição cadastrada; sem cobertura completa não exibe total. Pesos não persistem e não são metas ou prescrição. Não há ajuste energético personalizado nem acompanhamento clínico; a validação pelo nutricionista permanece pendente.
- Novas composições por 100 g: [TACO 4ª ed., tabela 1](https://nepa.unicamp.br/wp-content/uploads/sites/27/2023/10/taco_4_edicao_ampliada_e_revisada.pdf) itens 53 (pão francês), 461 (minas frescal), 463 (muçarela), 467 (prato), 468 (requeijão), 469 (ricota); [TBCA BRC0048G](https://www.tbca.net.br/base-dados-en/int_food_composition_2_edit.php?cod_produto=BRC0048G) (coalho). Alimentos sem referência específica ficam sem estimativa; demais dados TACO são os já existentes no projeto. Referências de medidas caseiras novas são exemplos aproximados, não porções de consumo.
- Novo campo local `nutri.pantry` (versão 1), sem alterações na chave de armazenamento, no diário, metas, marcações, cardápios e trocas anteriores. Não há coleta remota, autenticação nova, pagamento, serviço externo ou custo de API. Preferências e alimentos próprios só são salvos no navegador após ação do usuário. A economia nesta etapa consiste em aproveitar ingredientes disponíveis; preços, orçamento individual, lista de compras dinâmica, integração de ideias ao cardápio semanal e IA generativa são evoluções futuras.
- O atalho de ingredientes no AURVIK AI abre a montagem do NUTRI. O módulo usa regras determinísticas, não um modelo de linguagem. Service worker precacheia o novo JavaScript.
- Testes locais: `node --check nutri-pantry.js`, `node --check preview2.js`, `node --check sw.js`, `node --test tests/*.cjs` (8 testes aprovados, 0 falhas; inclui 112 refeições anteriores, 360 seleções variadas nos seis tipos, fontes, guarda de entradas, isolamento, totais e persistência simulada). Chromium local está sem executável, portanto testes de interface e offline em iOS/Android/dispositivo real ainda precisam ser concluídos. O build READY, isoladamente, não atesta esses testes.
