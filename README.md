# ECUMODEX
Site estático mobile-first para cotação de softwares automotivos. Produção: Cloudflare Workers (estelardiesel/Ecupro, branch main). Sem checkout e sem backend comercial. O WhatsApp abre uma solicitação; não registra uma venda nem envia a mensagem sozinho.

## Catálogo
Edite `catalog.json`: cada produto tem slug, nome, versão, descrição, pacote, recursos, compatibilidade, requisitos, fotos, vídeos, perguntas frequentes e status published. Apenas produtos published aparecem. Para fotos e vídeos, use arquivos reais/autorizados em assets; inclua texto alternativo, dimensão e legenda. Não invente especificações.

Execute `node scripts/build.mjs` para regenerar a home, páginas de produtos e dados do navegador. Commit dos arquivos gerados junto com o catálogo. Campanhas iniciais devem usar /software/pcmflash-15/. Ao despublicar um produto, retire também a pasta gerada do repositório. A configuração de site, telefone, domínio e IDs de pixels fica no catálogo.

## Contato e conversão
WhatsApp comercial: +55 11 91131-4089. Link abre mensagem predefinida com produto, finalidade e origem. UTMs são capturadas na sessão; somente códigos restritos são mantidos e nenhum conteúdo de conversa é enviado aos pixels. Para campanhas recomendamos utm_source=instagram|tiktok|facebook e códigos simples de campanha, sem dados pessoais.

## Medição
metaPixelId e tiktokPixelId ficam vazios por padrão. Configure apenas os IDs da conta comercial confirmada, regenere o site e valide com as ferramentas de teste dos respectivos gerenciadores. O visitante precisa permitir medição antes de carregar os scripts. Eventos de contato registram clique, não mensagem entregue ou compra. As preferências podem ser alteradas no rodapé. Complete a política de privacidade comercial e revise a medição antes de ativar tags.

## Deploy
O Worker existente ecupro usa npx wrangler deploy a partir da raiz, sem build obrigatório e com arquivos estáticos versionados. O domínio oficial é https://ecumodex.com, com https://www.ecumodex.com também associado ao Worker de produção. Os domínios personalizados são gerenciados no painel Cloudflare (Domains), e o arquivo wrangler.jsonc preserva a rota workers.dev anterior. As regras _redirects existentes foram preservadas. .assetsignore exclui arquivos de desenvolvimento da publicação.
Valide a versão no Cloudflare após o commit, acessando a home e a URL de produto. Não publique anúncios antes de confirmar relação das cargas, licenciamento, requisitos e mídia real.

## Idiomas / Languages
A versão padrão detecta a preferência do navegador e usa inglês para visitantes sem português ou inglês entre seus idiomas. O seletor PT/EN no cabeçalho permite escolher manualmente e guarda a preferência neste dispositivo. Links de campanha com idioma explícito prevalecem sobre a detecção.
- Português: /pt/ e /pt/software/pcmflash-15/
- Inglês: /en/ e /en/software/pcmflash-15/
- Automático: / e /software/pcmflash-15/
O catálogo mantém as traduções em products[].translations.en. Ao cadastrar um produto, forneça o texto em ambos os idiomas; depois execute node scripts/build.mjs e versione os arquivos gerados. As mensagens de WhatsApp também são localizadas; os parâmetros UTM acompanham a sessão. Não é usada geolocalização por IP.

## Identidade comercial
A marca visível é ECUMODEX (ECU PROGRAMMING). O repositório, nome do Worker, URL workers.dev anterior e identificadores internos de armazenamento, configuração e evento permanecem inalterados para preservar deploy, preferências dos visitantes e integrações. O campo site.origin aponta para https://ecumodex.com; as páginas geradas, metadados sociais, sitemap e robots usam esse domínio canônico.
