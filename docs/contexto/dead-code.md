# Dead code: candidatos e evidências

Levantamento estático feito em 2026-10-15 por busca de texto e de GUID em `.cs`, `.unity`, `.prefab`, `.asset` e `.controller`. **Nada foi removido.** Qualquer remoção deve ser feita em branch separada, com o projeto aberto na Unity para confirmar que nada quebra.

## Como ler os níveis de certeza

- **Confirmado:** nenhuma referência em código nem em cena/prefab.
- **Provável:** só se referencia a si mesmo no código. Pode ser usado por evento de UI (`OnClick`) ou por animação, que não aparecem na busca por nome.
- **Vivo:** tem chamador real. Não tratar como morto.

## Confirmado ou provável: métodos sem chamador

| Onde | Item | Nível | Evidência |
|---|---|---|---|
| `Managers/LevelManager.cs` | `goToNextLevel()` | Confirmado | Só a definição. Substituído por `UpToNextLevel()`, usado em `MenuPanelUI.cs:257`. |
| `Managers/LevelManager.cs` | `goToEndGame()` | Confirmado | Só chamado por `goToNextLevel()`. |
| `Managers/LevelManager.cs` | `goToLevelN(int)` | Confirmado | Só a definição. |
| `Managers/LevelManager.cs` | `getLevelN(int)` | Confirmado | Só a definição. |
| `Managers/LevelManager.cs` | `setCurrentLevel(LevelData)` | Confirmado | Só a definição. Há outro `setCurrentLevel(int)` em `DatabaseToCsv`, que é usado. |
| `FileManager.cs` | `writeLineInWeb(string)` | Provável | Só chamado de dentro de `writeLine`, em bloco comentado. |
| `FileManager.cs` | `SyncFS()` e `JS_FileSystem_Sync` (`DllImport`) | Provável | Só chamado de bloco comentado. Relevante se o build WebGL ainda grava arquivos. |
| `DatabaseToCsv.cs` | `fileSam` e `getHeaderSam()` | Parcial | `fileSam` está comentado. `getHeaderSam()` ainda entra no cabeçalho em `DatabaseToCsv.cs:233`, então não é totalmente morto. |

## Provável: scripts sem uso em código

Estes scripts têm só a própria referência no código. Podem estar presos em cenas ou prefabs. Confirmar no Unity antes de tratar como morto.

| Script | Pasta | Observação |
|---|---|---|
| `SoftGameManager.cs` | `Managers/` | `Singleton` sem chamadas. Tem 1 referência em cena/prefab. |
| `SamHandler.cs` | `Player/` | Só um `Debug.Log` ("Open SAM Painel"). O SAM foi desativado no CSV. |
| `EmojiGridHandler.cs` | `Assets/` (raiz) | Só `Debug.Log`. Pode estar ligado a um botão de UI. |
| `LastScoreController.cs` | `Assets/` (raiz) | Mostra os top 10 scores. Pode estar ligado a uma cena de resultados. |
| `LogToFile.cs` | `Scripts/` | Sem chamadas no código. Possível log de cena. |
| `DialogueSystem.cs` | `Scripts/` | **Não é morto:** usado por `PlayerController` e `AssistantController`. |
| `LookAndRotate.cs` | `Scripts/` | Sem chamadas no código. |
| `MoveDollyTarget.cs` | `Scripts/Utils/` | Sem chamadas no código. Pode ser usado por Cinemachine. |
| `PlayAudioFromAnimationEvent.cs` | `Scripts/Utils/` | **Pode não ser morto:** eventos de animação chamam métodos por nome, em arquivos `.anim`, que não foram buscados. |
| `VersionInfo.cs` | `UI/` | Sem chamadas no código. |

## Vivos: não tratar como dead code

- `DialogueSystem` (ver acima).
- `LoadCharacter`: usado por `RequestController` e `FollowAssistent`.
- `ChangeFace`: usado por `FollowAssistent`.
- `DebugUndercooked`: usado em vários lugares.
- `PathForActions`: classe comum, criada por `FollowAssistent`. Não tem GUID porque não é componente, o que foi um falso alarme.
- `Interactable`: classe base de vários appliances.
- `RequestMade`: usado por `DatabaseToCsv`.
- `GameManager.LevelData`: usado em `MenuPanelUI.cs:349`.
- `UpToNextLevel()`: usado em `MenuPanelUI.cs:257`.
- `AssistentModel.nextShouldHelp()`, `getFaceBasedPersona()`, `getMyData()`, `getGameAvailable()`, `reduceOneGame()`: usados em `RequestController`, `CharacterSelection` e `DatabaseToCsv`.

## Código comentado (candidato a limpeza, sem risco de execução)

**Feito** na branch `chore/remove-commented-code`, commit `501c139`: os blocos abaixo foram removidos. Só comentários saíram, então o código compilado não muda. Ainda não foi testado na Unity.

- `GameManager.cs`: blocos em torno de `TimeRemaining` (linhas 51-60), `StartMainMenuAsync` (113-138) e `ReturnPlateDirty` (233-241).
- `LevelManager.cs`: `Awake` comentado (61-76) e cargas de `LevelBase` comentadas (45-47).
- `DatabaseToCsv.cs`: `fileSam` comentado (34, 45).
- `FileManager.cs`: `writeLine` com `#if` comentado (71-80).

## Recomendação de ordem

1. Remover código comentado. É o menos arriscado e não muda comportamento.
2. Remover métodos confirmados de `LevelManager`.
3. Confirmar na Unity os scripts "prováveis" antes de remover qualquer um.
4. Só depois avaliar `FileManager.SyncFS`, se o build WebGL ainda grava arquivos de dados.

Ver [pontos-de-atencao.md](pontos-de-atencao.md) para a regra de não alterar o comportamento do experimento.
