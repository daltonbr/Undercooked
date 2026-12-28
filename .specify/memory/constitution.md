<!--
Sync Impact Report (temporário, remover antes de versionar)
- Versão: modelo vazio → 1.1.0
- Princípios criados: I a VI (VI, robustez e escalabilidade, pedido pelo responsável)
- Seções criadas: Restrições do projeto; Fluxo de trabalho; Governança
- Removidas: nenhuma
- Nota: a premissa "o comportamento não pode mudar porque as coletas já foram feitas" foi
  retirada pelo responsável em 2026-12-27. Só existe uma coleta antiga; a do mestrado não foi feita.
- Pendências: confirmar o Princípio I (padrões iguais aos de hoje) sem a premissa antiga.
-->

# Constituição do Let's Cook

## Core Principles

### I. Mudança de comportamento é explícita
O comportamento do jogo PODE mudar. A coleta do mestrado ainda não foi feita.
Toda mudança de comportamento DEVE estar escrita na especificação da funcionalidade, com o
"antes" e o "depois". Nada muda de carona em uma refatoração ou correção.
Uma configuração nova DEVE ter como padrão o valor de hoje, salvo se a especificação declarar
outro padrão.
Motivo: o pesquisador precisa saber exatamente o que o participante vai jogar.

### II. Protocolo reprodutível
Todo parâmetro que altera o que o participante vivencia DEVE ser registrado junto aos resultados
da sessão, fase a fase, com os valores efetivamente usados.
Uma mesma configuração DEVE produzir as mesmas regras de jogo em qualquer máquina suportada.
Motivo: sem isso, os dados de condições diferentes não podem ser separados nem replicados.

### III. Dados dos participantes
Os dados coletados NÃO PODEM se perder por causa de configuração inválida ou tela incompatível.
Mudança em nome de arquivo, coluna ou significado de coluna DEVE ser declarada na especificação.
Dados reais de participantes NÃO PODEM ir para documentos, especificações ou repositório.

### IV. Configuração falha de forma visível
Valor inválido ou contraditório no arquivo de configuração DEVE ser avisado antes de o
participante começar a jogar. O jogo NÃO PODE substituir o valor em silêncio.

### V. Simplicidade
Só entra o que um pesquisador pediu. Estruturas genéricas (como MODs) DEVEM ser justificadas
por pelo menos dois casos de uso reais antes de serem adotadas.

### VI. Robustez e escalabilidade
Toda solução DEVE ser desenhada para crescer (mais pesquisadores, estudos e participantes) sem
reescrita, e para resistir a falhas: queda de rede ou de servidor NÃO PODE perder dados nem
trocar a configuração de uma sessão em silêncio.
O Princípio V continua valendo: preferir serviços gerenciados e simples a infraestrutura própria.

## Restrições do projeto

- Unity 6 (6000.6.6f1), com publicação em WebGL.
- Documentos da Spec Kit em português (pt-BR).
- A coleta antiga continua existindo: o código usado nela DEVE ser identificável no histórico.

## Fluxo de trabalho

- Ordem: especificar, esclarecer, planejar, quebrar em tarefas, implementar.
- Cada mudança é verificada no jogo rodando, inclusive com a configuração padrão.

## Governance

Esta constituição prevalece sobre as demais práticas do projeto. Emendas são pedidas ou aprovadas
pelo responsável do projeto, registradas com data e versão (semântica: MAJOR remove ou redefine
princípio, MINOR acrescenta, PATCH esclarece). Todo plano DEVE conferir os princípios acima.

**Version**: 1.1.0 | **Ratified**: 2026-12-27 | **Last Amended**: 2026-12-27
