# Feature Specification: Tela estável e protocolo configurável

**Feature Branch**: `001-config-geral-pesquisa`

**Created**: 2026-12-27

**Status**: Draft

**Marco**: 31/12/2026 é um ponto de controle (entregar o que couber), não o prazo final.

**Input**: partes 1 (geral) e 2 (pesquisadora Jessica Santiado) da lista de cerca de 30 mudanças
pedidas pelos professores. As demais partes ainda vão chegar. Prazo informado: 31/12/2026.

## Valores de hoje (referência dos padrões)

Lidos do código e dos arquivos do projeto, sem rodar o jogo.

| Item | Hoje |
|---|---|
| Fases | Treino + 10 fases |
| Tempo da fase | Treino 120 s; fases 90 s (o README diz 60 s) |
| Ajudantes | 5, com 2 jogos cada |
| Velocidade do chef | 4 |
| Velocidade / chance de dormir | Ana 4/10%, Danilo 3/30%, Carlos 2/20%, Breno 1/60%, Eva 1/60% |
| Pedidos | 1 a cada 10 s, até 3 simultâneos; sopa de tomate ou de cebola |
| Pontos por prato | 20, mais bônus de 0, 2, 4 ou 6 por rapidez |
| Pedido expirado | menos 10 pontos |
| Tempo para o pedido expirar | 120 s no primeiro uso; aumenta 60 s cada vez que o pedido é reaproveitado |
| Estrelas | 30 / 50 / 70 pontos |
| Fim da fase | somente por tempo |

Observação: com fases de 90 s e pedidos de 120 s ou mais, um pedido praticamente não expira nas
fases numeradas. Parece ser um defeito, não uma escolha.

A coleta antiga foi feita dentro do Unity, sempre com a mesma tela. O jogo agora roda no
navegador, onde a resolução varia.

### Mudanças declaradas de comportamento

| Item | Antes | Depois |
|---|---|---|
| Bônus de rapidez | 0 a 6 pontos | desligado por padrão, pode ser ligado |
| Expiração de pedido | sempre ativa, tempo crescente | opcional, desligada por padrão, tempo fixo |
| Imagem | ocupa a janela | sempre 16:9 |
| Horários no CSV em fase por pontuação | tempo restante | segundos decorridos |

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Jogar em qualquer tela sem perder cliques (Priority: P1)

O participante joga em qualquer monitor ou janela. A imagem mantém 16:9, com faixas nas sobras, e
o cursor e o clique coincidem com o que é visto.

**Why this priority**: hoje o participante pode ficar preso em "como está se sentindo agora", e a
resposta registrada depende do tamanho da janela.

**Independent Test**: jogar uma sessão em três tamanhos de tela e clicar nos mesmos pontos do grid.

**Acceptance Scenarios**:

1. **Given** uma janela que não é 16:9, **When** o jogo é exibido, **Then** a imagem fica em 16:9
   sem distorção e sem cortes.
2. **Given** o grid de emoções, **When** o mouse passa sobre ele, **Then** o cursor vira pointer
   somente dentro do grid.
3. **Given** o grid de emoções, **When** o participante clica fora dele, **Then** nada é
   registrado.
4. **Given** o mesmo ponto do grid em tamanhos de tela diferentes, **When** é clicado, **Then** o
   valor registrado é o mesmo.

---

### User Story 2 - Pesquisador configura o protocolo (Priority: P2)

O pesquisador define os parâmetros para a sessão inteira e, se quiser, muda fases específicas,
sem alterar o código.

Os pesquisadores não são programadores: eles configuram por uma tela, que pode ficar fora do
jogo, sem editar texto de arquivo. A configuração fica guardada em um servidor, de onde o jogo a
lê.

**Why this priority**: é o pedido central da pesquisadora e a base das próximas mudanças.

**Independent Test**: mudar o tempo de uma fase e a velocidade do chef, jogar e conferir.

**Acceptance Scenarios**:

1. **Given** nenhuma configuração, **When** a sessão roda, **Then** valem os valores de hoje.
2. **Given** um valor geral e outro para a fase 3, **When** a fase 3 começa, **Then** vale o da
   fase 3, e as demais usam o geral.
3. **Given** uma fase sem ajudante, **When** ela começa, **Then** o ajudante não aparece nem
   aceita pedidos.
4. **Given** uma fase com passagem aberta, **When** ela começa, **Then** o chef atravessa até o
   outro lado.
5. **Given** uma fase com ajudante perfeito, **When** ele recebe um pedido possível, **Then** ele
   nunca dorme, anda rápido (padrão: velocidade 4) e conclui a entrega.
6. **Given** um valor inválido, **When** o jogo carrega, **Then** o problema é informado antes de
   o participante começar.

---

### User Story 3 - Resultados acompanhados da configuração (Priority: P2)

Ao final, o pesquisador recebe, além dos resultados, um arquivo com os valores usados em cada fase.

**Why this priority**: sem isso, dados de protocolos diferentes se misturam.

**Independent Test**: jogar duas fases configuradas de forma diferente e conferir o arquivo.

**Acceptance Scenarios**:

1. **Given** uma sessão concluída, **When** os arquivos são entregues, **Then** há um arquivo de
   configuração com uma entrada por fase jogada, ligado à sessão.
2. **Given** um valor que veio do padrão, **When** o arquivo é lido, **Then** o valor aparece
   mesmo assim.

---

### User Story 4 - Escolher como a fase termina (Priority: P3)

Cada fase termina por um único critério: tempo **ou** pontuação.

**Independent Test**: configurar uma fase por pontuação, atingir a meta e ver a fase encerrar.

**Acceptance Scenarios**:

1. **Given** uma fase por pontuação, **When** o participante atinge a meta, **Then** a fase
   termina e segue o mesmo fluxo do fim por tempo.
2. **Given** uma fase por tempo, **When** o tempo acaba, **Then** a fase termina,
   independentemente dos pontos.

---

### User Story 5 - Painel das últimas entregas (Priority: P3)

Um painel mostra, das últimas X entregas, quantas foram de cada prato. Exemplo: "nas últimas 30
entregas: 10 de tomate e 20 de cebola".

**Independent Test**: fazer entregas conhecidas e conferir os números do painel.

**Acceptance Scenarios**:

1. **Given** menos de X entregas, **When** o painel é exibido, **Then** ele considera só as que
   existem.
2. **Given** alface ligada, **When** uma salada é entregue, **Then** o painel a conta como um
   prato próprio.

---

### User Story 6 - Alface, ingrediente sem panela (Priority: P3)

Os pedidos podem incluir um prato novo de alface. A alface já sai cortada da caixa: o
participante a coloca no prato e entrega. Fica desligada por padrão.

**Independent Test**: ligar a alface, receber um pedido, preparar e entregar sem usar a panela.

**Acceptance Scenarios**:

1. **Given** alface ligada, **When** o participante a pega da caixa, põe no prato e entrega, **Then** o
   pedido é aceito e pontuado.
2. **Given** alface desligada, **When** a sessão roda, **Then** ela não aparece.

### Edge Cases

- A janela muda de tamanho no meio da fase ou durante o grid de emoções.
- Fase por pontuação sem limite de tempo: se a meta não for atingida, a fase não acaba.
- Meta que não é múltipla dos pontos por prato, com bônus ou penalidade ligados.
- Passagem aberta: o chef atravessa, o ajudante continua só no lado dele.
- Pedido ao ajudante envolvendo alface.
- Recarregar a página no meio da sessão.
- Servidor indisponível ou lento quando o jogo abre.
- Pesquisador altera a configuração enquanto há um participante jogando.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O jogo MUST ser exibido sempre em 16:9, sem distorção, em qualquer tela ou janela.
- **FR-002**: Cursor e clique MUST coincidir com os elementos visíveis, inclusive nos limites do
  grid de emoções.
- **FR-003**: O valor registrado no grid MUST depender só do ponto do grid, nunca do tamanho ou
  da resolução da tela.
- **FR-004**: O pesquisador MUST poder definir, para a sessão e por fase: tempo, velocidade do
  chef e do ajudante, quantidade de pedidos, expiração (ligada ou não, e em quanto tempo),
  pontos por prato, bônus de rapidez, presença do ajudante, ajudante perfeito, passagem aberta e
  critério de fim.
- **FR-005**: O pesquisador MUST poder definir as fases de cada ajudante e as fases sem
  ajudante. O total de fases é a soma delas, além do treino.
- **FR-006**: Sem configuração, o jogo MUST usar os valores de hoje, com as exceções da tabela
  de mudanças declaradas.
- **FR-007**: A configuração MUST poder ser criada por quem não programa, em uma tela que pode
  ficar fora do jogo, e MUST ser lida antes de a sessão começar.
- **FR-008**: Configuração inválida ou contraditória MUST ser informada antes do jogo, sem
  substituição silenciosa.
- **FR-009**: Para cada fase jogada, o sistema MUST registrar a configuração efetiva em arquivo
  separado, ligado à sessão.
- **FR-010**: Cada fase MUST terminar por exatamente um critério: tempo ou pontuação.
- **FR-011**: O jogo MUST poder exibir o painel das últimas entregas, por tipo de prato,
  desligado por padrão.
- **FR-012**: O jogo MUST poder incluir o prato de alface, já cortada na caixa, desligado por
  padrão.
- **FR-013**: A passagem aberta MUST remover os 2 balcões roxos mais à esquerda. O ajudante não
  atravessa.
- **FR-014**: As configurações MUST ficar em um servidor que comporte mais pesquisadores e
  estudos sem reescrita. Somente pesquisadores autorizados podem criá-las ou alterá-las.
- **FR-015**: Se a configuração não puder ser obtida, o jogo MUST avisar e não começar, sem
  trocar por outra em silêncio.
- **FR-016**: A configuração obtida no início da sessão MUST valer até o fim dela.
- **FR-017**: Os resultados e o registro de configuração de cada sessão MUST ser enviados ao
  servidor. Falha de rede NÃO PODE perder dados: o envio é retomado, e o download no navegador
  continua como reserva.
- **FR-018**: Somente pesquisadores autorizados podem ler resultados. Os dados MUST ser
  identificados sem nome real do participante.

### Fora do escopo por enquanto

- MODs: reavaliar quando a lista completa mostrar o que a configuração não cobre.

### Key Entities

- **Configuração da sessão**: valores gerais, fases por ajudante e fases sem ajudante.
- **Configuração da fase**: valores que substituem os gerais naquela fase.
- **Registro de configuração**: valores efetivos de cada fase jogada, ligados à sessão.
- **Entrega**: prato entregue e seu tipo.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Em 3 tamanhos de tela, incluindo um que não é 16:9, 100% dos cliques de teste no
  grid caem no ponto visto, com diferença de no máximo 2 unidades na escala registrada.
- **SC-002**: O pesquisador muda um parâmetro e o confere no jogo em menos de 5 minutos, sem
  recompilar.
- **SC-003**: 100% das fases jogadas têm a configuração efetiva registrada.
- **SC-004**: Sem configuração, uma sessão segue os valores de hoje, exceto as mudanças declaradas.

## Assumptions

Confirmadas em 2026-12-27:

- O servidor guarda as configurações e os resultados.
- O painel conta as entregas da sessão inteira, feitas pelo participante ou pelo ajudante a
  pedido dele.
- O ajudante perfeito anda na velocidade 4 por padrão e só age quando recebe pedido.
- O ajudante não prepara nem entrega alface nesta versão.
- A fase por pontuação não tem limite de tempo.

A confirmar:

- "Quantidade de pedidos que chegam" abrange intervalo e máximo simultâneo.
- Quando a expiração é ligada, o padrão é 120 s fixos.
- Os arquivos de resultados atuais mantêm nomes e colunas.
- Candidato a avaliar no plano: Cloudflare ou outro serviço gerenciado simples.
