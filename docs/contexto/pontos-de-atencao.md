# Pontos de atenção

Status possíveis: **a verificar** (suspeita, não testada), **confirmado** (lido no código e reproduzido), **corrigido**.

Última revisão: 2026-10-15, por leitura estática do código. Nada foi executado.

## Premissa de trabalho

O experimento já foi aplicado e os dados já foram coletados. O código atual é a referência do que os participantes jogaram. Por isso:

- Os itens abaixo são para **documentar e decidir**, não para corrigir por padrão. Mudar cenas, pontuação ou formato dos CSVs pode tornar os dados já coletados não comparáveis.
- Dead code pode ser removido com cuidado, em branch separada, sem alterar fluxo nem saída de dados. Ver [dead-code.md](dead-code.md).
- O problema de `Assets/Results/` no git está registrado e fica para decisão do usuário.

## Bugs suspeitos

### 1. Todos os níveis podem carregar a cena de treino
- **Onde:** `Assets/Scripts/Managers/LevelManager.cs`, linhas 20-21 e 136-145.
- **Problema:** `GameSceneName = "LevelTraining"` é igual a `TrainingSceneName`. Em `LoadGameScene()`, o índice 0 carrega `LevelTraining` e os outros índices também carregam `GameSceneName`, que é a mesma cena.
- **Hipótese:** pode ser intencional (usar a mesma cena e trocar só o `LevelData`), ou um erro de copiar e colar. A cena `game` ou `Level1 1` pode ter sido a intenção original.
- **Status:** **confirmado como comportamento real do build.** A lista de cenas do Build Profiles (print de 2026-10-15) tem só `Menu` (0), `LevelTraining` (1), `SelectAssistant` (2) e `TutorialPhase` (3). `game`, `Level1 1` e `selection` não estão no build, então `LevelTraining` é a única cena de jogo. Todos os níveis rodam nela, diferenciados apenas pelo `LevelData` carregado. Como o experimento já foi aplicado, isso deve ser documentado como está, e não corrigido. Pendente: confirmar que o `LevelData` correto chega ao `GameManager`.

### 2. Índice estourando ao passar do nível 10 (só em código morto)
- **Onde:** `LevelManager.cs`, método `goToNextLevel()`, linhas 183-192.
- **Problema:** quando `currentLevelIndex == 10`, chama `goToEndGame()` e **não retorna**. Depois incrementa o índice, que pode passar do array de 12 posições.
- **Status:** **não é risco real.** `goToNextLevel()` não tem chamadores (ver [dead-code.md](dead-code.md)). O fluxo usa `UpToNextLevel()`. Ainda vale remover em branch separada.

### 3. `GameManager.level1` pode dar nível errado
- **Onde:** `GameManager.cs`, linha 22 e propriedade `LevelData` (linha 62).
- **Problema:** `GameLoop` usa `LevelManager`, mas `GameManager.LevelData` retorna `level1`. Esse getter **é usado** em `MenuPanelUI.cs:349`.
- **Status:** a verificar. Conferir o que está atribuído a `level1` no Inspector da cena, e o que `MenuPanelUI` faz com esse valor. Se for o treino ou um nível diferente do atual, o dado exibido pode ter sido diferente do que o participante jogou.

### 4. `UpToNextLevel` e `goToNextLevel` fazem a mesma coisa de formas diferentes
- **Onde:** `LevelManager.cs`, linhas 95-103 e 183-192.
- **Problema:** `UpToNextLevel` salva o score antes de avançar. `goToNextLevel` não salva.
- **Status:** **descartado como bug.** O fluxo real usa `UpToNextLevel()` (`MenuPanelUI.cs:257`), que salva o score. `goToNextLevel` é código morto.

## Inconsistências de documentação

- **Versão da Unity:** o `README.md` diz Unity 2021 LTS, mas o projeto está em 6000.6.6f1. Atualizar o README ou documentar a migração.
- **Níveis:** `LevelManager.StartLevels()` carrega `Level1` a `Level10` e `LevelTreino`. Verificado: todos existem em `Resources/Levels/`. Também existem `LevelData-FastTest.asset` e `LevelSample.asset`, que não são usados por `StartLevels()`.
- **Perfis:** o README fala em 3 perfis, mas são 5 assistentes. Dois são `Good`, um é `Neutral` e dois são `Bad`. Isso precisa estar explícito na análise, porque o número de participantes por condição depende da alocação.
- **Pasta de saída:** o código grava em `Application.dataPath + "/results/"` (minúsculo), e a pasta real é `Assets/Results/`. No Windows isso funciona, mas em sistemas com diferença de maiúsculas pode quebrar.

## Dados e privacidade

- **PRIORIDADE ALTA: 112 arquivos de `Assets/Results/` estão versionados no git.** O `.gitignore` (linha 36) tem `Assets/Results/*`, mas os arquivos foram commitados antes ou adicionados à força. Qualquer clone ou push do repositório expõe dados de participantes. Ações sugeridas, sem executar nada ainda:
  1. Confirmar com o pesquisador se esses arquivos podem existir no repositório e se o remoto é público.
  2. Remover do índice sem apagar do disco: `git rm -r --cached Assets/Results`.
  3. Se o remoto for público ou compartilhado, avaliar reescrever o histórico (o que é destrutivo e precisa de autorização explícita).
- **`Assets/Results/` contém dados reais de participantes.** Não copiar, não colar em documentos e não compartilhar.
- **Arquivos com `15-10-2026`:** há sessões de hoje. Podem ser testes ou coletas reais. Confirmar com o pesquisador antes de tratá-las como teste.

## Estado do repositório

- **Muitos `.meta` modificados e não commitados.** Quase todos de texturas e de `3rdParty`. Provavelmente reimportação pela Unity 6, mas revisar antes de commitar para não misturar com mudanças reais.
- **Código comentado e `Debug.Log` em excesso.** Há blocos inteiros comentados em `GameManager.cs` (linhas 51-60, 113-138, 233-241). Limpeza fica para depois, e não deve ser misturada com correções de bug.
- **Dependência externa:** `com.daltonlima.core` vem do GitHub. Se o repositório sumir, o build quebra. Considerar um fork ou cópia local.

## Bug da câmera na fase (web), em aberto

- **Sintoma:** na fase `LevelTraining` no build web, depois da animação inicial, a câmera fica presa numa visão estranha (objeto amarelo em primeiro plano). Não troca para a câmera do jogador.
- **No Editor (Play mode):** funciona, conforme relato do usuário.
- **Console do build web (2026-10-15):** sem erros. Sequência: `Starting level 0` → `[DatabaseToCsv] Cleaning Level` → avisos `Trying to get length of sound which is not loaded yet` (repetidos) → `[TutorialManager] Tutorial started`.
- **Conclusão parcial:** `FocusFirstPlayer()` roda antes de `TutorialManager.Init()` em `GameManager.StartLevelAsync`, e o log "Tutorial started" aparece. Logo, não houve `NullReferenceException` na troca de câmera. A hipótese de referência perdida na troca direta fica mais fraca.
- **Hipóteses restantes:** (a) Cinemachine no WebGL com prioridade ou blend de câmeras; (b) `MoveDollyTarget` (oscilação com `Task.Delay`) continuando a mover a câmera de dolly; (c) `SwitchDollyCamera` e `FocusFirstPlayer` com ordem diferente do esperado por causa do `await Task.Delay(3000)`.
- **Próximo passo:** confirmar no Editor, em build de Development, o estado de `CM vcam1`, `dollyCamera` e `CinemachineBrain` depois de 5 s. Ou adicionar logs temporários no `CameraManager`.
- **Observação:** os avisos de "sound which is not loaded" indicam que o áudio é lido antes de carregar. Pode ser sem relação com a câmera, mas vale anotar.

## Próximas verificações sugeridas

1. Abrir `Scenes/` no Unity e confirmar qual cena é a de jogo real (itens 1 e 2).
2. Procurar chamadas a `GameManager.LevelData` e a `goToNextLevel` / `UpToNextLevel` (itens 3 e 4).
3. Resolver a situação de `Assets/Results/` no git (seção de privacidade, prioridade alta).
