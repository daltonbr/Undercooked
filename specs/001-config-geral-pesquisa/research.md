# Pesquisa (Fase 0)

## Hospedagem
- **Decisão**: o jogo continua no GitHub Pages. API e página dos pesquisadores em um Cloudflare
  Worker, com banco D1. Acesso dos pesquisadores por Cloudflare Access (código por e-mail).
- **Motivo**: o build tem 85 MB e o limite por arquivo estático do Workers é 25 MiB.
- **Limites do plano grátis** (páginas oficiais, 27/12/2026): 100 mil requisições/dia, 10 ms de
  CPU por requisição; D1 com 5 milhões de linhas lidas e 100 mil escritas por dia, 5 GB no total.
  Arquivos estáticos não contam. O Access grátis vai até 50 usuários.
  Ao estourar o limite diário, o D1 devolve erro até 00:00 UTC.
  Fontes: developers.cloudflare.com/workers/platform/{pricing,limits}, /d1/platform/pricing.
- **Alternativas**: Firebase e Supabase atendem, mas não foram comparados a fundo; servidor
  próprio foi descartado pela manutenção.
- **A verificar**: tamanho máximo de banco no D1 grátis (uma busca indicou 500 MB); ativação do
  Access em endereço workers.dev; região do D1 e implicações de LGPD.

## Configuração resolvida no servidor
- **Decisão**: o pesquisador edita "geral + exceções por fase"; o servidor grava também a versão
  expandida, com todos os valores de cada fase. O jogo lê só a expandida.
- **Motivo**: a mistura fica em um lugar só, testável; o registro da sessão é o próprio objeto.
- Versões publicadas são imutáveis.

## Envio de resultados
- **Decisão**: depois de cada escrita, o jogo envia o arquivo inteiro (PUT idempotente). Envios
  pendentes são repetidos, inclusive ao reabrir o jogo. O download no navegador continua.
- **Motivo**: reenviar não duplica linhas e não depende de ordem.

## 16:9 e emojigrid
- Achado: o build em LetCook/dist/web usa um canvas fixo de 960x600 (16:10), e o grid aceita cliques em um
  retângulo fixo em pixels (x 500 a 1050, y 175 a 725), calculando o valor com x 500 a 1050 e
  y 180 a 720. É a causa provável dos três defeitos relatados.
- **Decisão**: modelo de página próprio que centraliza um canvas 16:9 com faixas; área clicável e
  valor calculados no retângulo visível do grid, normalizados de -50 a +50; cursor pointer
  definido pela página quando o mouse está sobre o grid.
- **Em aberto**: a resolução da janela do Unity na coleta antiga não é conhecida, e os valores
  gravados não permitem deduzi-la, porque o retângulo fixo já os limita à faixa.
- **Dados antigos** (agregado de 20 arquivos, 179 pares nível/resposta, inclui testes de 10/2026):
  X = -141 e Y = -83 correspondem a nenhum clique (posição 0,0). Excluir da análise.
- **Decisão**: sem clique no grid, a versão nova não permite enviar a resposta.

## Outros achados no código
- Expiração: o tempo inicial acumula a cada reaproveitamento (`Order.Setup`).
- Prato não aceita ingrediente solto (`Plate`: "Not implemented"); a alface exige isso.
- `LevelManager` tem lista fixa de 12 posições; precisa virar lista vinda da configuração.
- Parâmetros de assistente são assets: não alterar em execução; calcular o valor efetivo.
- A enumeração de ingredientes já tem `Lettuce`; faltam modelo, caixa, ícone e pedido.
