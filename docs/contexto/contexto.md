# Let's Cook: contexto do projeto

## 1. O que é

**Let's Cook** é um *serious game* de pesquisa, desenvolvido em 2023, para **indução emocional controlada em laboratório** (CAAE 67799523.9.0000.5407).

- O jogador é um cozinheiro com **60 segundos por rodada** para atender pedidos.
- Ele coopera com um **assistente controlado por IA**.
- A variável independente é o **perfil de personalidade do assistente**, que induz diferentes estados afetivos sob pressão de tempo.

Origem técnica: o projeto nasceu como continuação do **Undercooked** (`LetCook/README.md`, seção "Undercooked"), uma recriação sem fins comerciais de Overcooked feita como exercício de arquitetura. A arquitetura de interação e de estados veio desse projeto.

## 2. Perfis experimentais

| Perfil no README | Enum (`PersonalityType`) | Assistentes (`Assets/Resources/Assistant/`) | Expressão facial |
|---|---|---|---|
| Facilitator (indução positiva) | `Good` | Ana, Danilo | Happy |
| Neutral (controle) | `Neutral` | Carlos | Confused |
| Detractor (indução negativa) | `Bad` | Breno, Eva | Angry |

Parâmetros por assistente (valores dos `.asset`):

| Nome | Personalidade | Velocidade | Prob. de dormir | Índice |
|---|---|---|---|---|
| Ana | Good | 4 | 0,1 | 0 |
| Carlos | Neutral | 2 | 0,2 | 2 |
| Danilo | Good | 3 | 0,3 | 3 |
| Breno | Bad | 1 | 0,6 | 1 |
| Eva | Bad | 1 | 0,6 | 4 |

- "Dormir" significa que o assistente deixa de ajudar naquela ação (`AssistentModel.nextShouldHelp`). É o mecanismo de sabotagem sutil do perfil Detractor.
- Cada assistente começa com 2 "vidas" de jogo (`MainDatabase.LifeManager`, valor 2 para cada índice).

## 3. Arquitetura

Repositório git: `LetCook\` (a pasta acima, `letscook\`, é só um wrapper). Branch principal: `master`.

Pastas de `Assets/Scripts/`:

- `Managers/`: `GameManager` (loop principal, pontuação, timer), `LevelManager` (níveis e trocas de cena), `OrderManager` (pedidos), `TutorialManager`, `CameraManager`, `PanasUI`.
- `Appliances/`: estações (`ChoppingBoard`, `CookingPot`, `Hob`, `Plate`, `Sink`, `Trash`, `Extinguisher`, `DeliverCountertop`, `IngredientCrate`, `DishTray`, `Countertop`).
- `Player/`: `PlayerController`, `AssistantController`, `InputController`, `InteractableController`, `SamHandler`, `TutorialHandler`.
- `Requests/`: comportamento do assistente. `PathForActions` (511 linhas de caminho e ações), `FollowAssistent`, `RequestController`, `ChangeFace`, `RequestMade`.
- `Model/`: `Order`, `Request`, `Ingredient`, `Interactable`, `IPickable`, enums (`IngredientType`, `RequestType`, `ResponseType`, `PersonalityType`, `IngredientStatus`) e `FaceData`.
- `Data/`: `LevelData`, `OrderData`, `IngredientData`, `RequestData`, `MainDatabase`.
- `UI/`: `MenuPanelUI`, `OrderUI`, `OrdersPanelUI`, `ScoreUI`, `CountdownUI`, `NotificationUI`, `DeliverCountertopUI`.
- Raiz de `Scripts/`: `AssistentModel`, `DialogueSystem`, `CharacterSelection`, `LoadCharacter`, `DatabaseToCsv`, `FileManager`, `LogToFile`, `DebugUndercooked`, `LookAndRotate`.

Padrões que aparecem no código:

- Singleton via `DaltonLima.Core.Singleton<T>` em `GameManager`.
- `LevelManager` e `DatabaseToCsv` são `ScriptableObject`s usados como singletons, para sobreviver a recompilações em modo Play.
- Eventos estáticos (`OnScoreUpdate`, `OnOrderDelivered`, `OnPlateDropped`, `OnLevelStart`, `OnTimeIsOver`) fazem a comunicação entre sistemas.
- Corotinas e `async/await` para tempo de jogo e notificações.

## 4. Fluxo de cenas

Pelas funções de `LevelManager`:

1. **Menu** (`Menu`)
2. **Seleção de assistente** (`SelectAssistant`)
3. **Tutorial escrito** (`TutorialPhase`)
4. **Treino** (`LevelTraining`, índice 0)
5. **Níveis 1 a 10** (ver nota de atenção sobre a cena de jogo)

Cenas no Build Profiles (confirmado pelo print de 2026-10-15): `Menu`, `LevelTraining`, `SelectAssistant` e `TutorialPhase`, nessa ordem de índice. `LevelTraining` é a única cena de jogo no build, e roda todos os níveis.

Fora do build: `TestScene` (desmarcada), `game`, `Level1 1` e `selection`. Carregar qualquer uma delas em runtime falharia.

## 5. Dados e coleta

- `DatabaseToCsv` cria, ao iniciar, três arquivos por sessão em `Assets/results/`, com nome `dd-MM-yyyy_HH-mm_*`:
  - `_levels.csv`: nível, pontuação total, número de entregas, pedidos e ações do assistente.
  - `_panas.csv`: questionário PANAS (5 perguntas e respostas).
  - `_logFile.txt`: log de eventos (via `LogToFile`).
- `FileManager` faz a escrita em arquivo. Tem uma chamada `DllImport("__Internal")` para sincronizar o sistema de arquivos do navegador em WebGL.
- **Dados sensíveis:** `Assets/Results/` contém sessões reais de participantes, com nomes em pseudônimo. Não copiar para documentos de contexto nem publicar. **Atenção:** o `.gitignore` ignora essa pasta, mas 112 arquivos dela estão versionados no git. Ver `pontos-de-atencao.md`.

## 6. Ambiente e versões

- **Unity:** `ProjectSettings/ProjectVersion.txt` aponta **6000.6.6f1**. O README diz "Unity 2021 LTS". O histórico mostra a migração: 2020.2 → 2020.3.40f1 → 2021.3.11f1 → atual.
- **Pacotes principais** (`Packages/manifest.json`): Universal Render Pipeline 17.6.0, Input System 1.20.0, Cinemachine 6.6.0, ProBuilder 6.1.2, Timeline 6.6.0, FBX Exporter 5.1.6, uGUI 2.6.0, Test Framework 1.8.0.
- **Dependência externa:** `com.daltonlima.core` vem de um repositório GitHub (`daltonbr/com.daltonlima.core`).
- **Alvo de build:** WebGL (`BuildWeb/` com `index.html`).
- **Assets de terceiros:** `Assets/3rdParty/` (Lean GUI, Lean Transition, Lean Common), `CasualGameSounds`, `EmojiParty`, `2D Atlas Speechbubbles`.
- **Estado do git:** há centenas de `.meta` modificados e não commitados, quase todos de texturas e de 3rdParty. Provavelmente reimportação da Unity.
- **Branches remotas:** `origin/1.0.1`, `origin/2.0`, `origin/v1.0`, `origin/master`. O commit mais recente local é `b4d6c10 update documentation.`.

## 7. Histórico recente (git)

De cima para baixo, do mais recente:

- `b4d6c10` update documentation.
- `6d72e7b` version 2.0
- `adb8e56` version 1.0
- `d3a9c09` adding dialogue boxes.
- `3acc337` updating textures.
- `1f27f90` Update Unity 2021.3.11f1 LTS
- `be6942a` Unity 2020.3.40f1 LTS and packages

Antes disso há commits de refatoração por namespace (`Code review UI/Data/Player/Appliance & Managers namespaces`), o que explica os namespaces `Undercooked.*` em todo o código.
