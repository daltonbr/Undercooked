# Modelo de dados

## Estudo
`code` (aleatório, vai no link), `nome`, `donos` (e-mails), `versaoAtual`.

## VersaoDeConfiguracao (imutável)
`estudo`, `numero`, `autoria` (geral + exceções), `resolvida` (contrato em contracts/protocol.md),
`publicadaPor`, `publicadaEm`.

## Sessao
`id` (UUID), `estudo`, `versao`, `tokenDeEnvio`, `iniciadaEm`, `versaoDoJogo`. Sem nome real.

## ArquivoDeSessao
`sessao`, `nome` (levels.csv | panas.csv | config.json), `conteudo`, `atualizadoEm`.
Chave: (sessao, nome). Uma atualização não pode encurtar o conteúdo já gravado.

## Estados de envio no jogo
pendente -> enviado. Falha mantém pendente.

## Validação (no servidor ao publicar, e no jogo ao ler)
- Tempo, velocidades, intervalo, máximo de pedidos e pontos: maiores que zero.
- Máximo de pedidos simultâneos até 5 (limite do painel a confirmar).
- Fases com ajudante = soma dos jogos por ajudante.
- Bônus de rapidez exige expiração ligada (o bônus é calculado sobre o tempo do pedido).
- Fim por pontuação: meta múltipla dos pontos por prato; aviso se bônus ou expiração ligados.
- Ajudante perfeito ou velocidade do ajudante exigem fase com ajudante.
