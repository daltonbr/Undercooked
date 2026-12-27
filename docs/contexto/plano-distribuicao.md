# Plano: projeto limpo para distribuição a outros pesquisadores

Objetivo: outros pesquisadores devem conseguir repetir o protocolo com o mesmo código, sem dados de participantes e sem código sem função. Qualquer mudança que altere o fluxo, a pontuação ou o formato dos CSVs fica fora deste plano, porque quebra a comparabilidade com os dados já coletados.

Última revisão: 2026-10-15.

## 1. Bloqueadores (precisam de decisão antes de distribuir)

| # | Item | Situação | Decisão necessária |
|---|---|---|---|
| 1 | `Assets/Results/` versionado | 112 arquivos de dados de participantes (5,6 MB) estão no git, apesar do `.gitignore` | Remover do índice e do histórico, ou distribuir a partir de um repositório novo sem histórico. Remover do histórico reescreve commits e exige autorização explícita. |
| 2 | Licenças dos assets de terceiros | `EmojiParty` (84 MB), `Art` (43 MB), `CasualGameSounds` (10 MB), `3rdParty` (13 MB) e `Audio`. Só há `License.txt` na raiz, de Dalton Lima, que cobre o pacote dele | Conferir a licença de cada pacote. Pacotes sem licença que permita redistribuição devem sair do repositório. |
| 3 | Versão de referência do protocolo | Não há tag que marque o código usado na coleta | Confirmar qual commit foi usado nas coletas. Sugestão: criar uma tag `protocolo-original` nesse commit, para que a replicação parta do código exato. |
| 4 | Visibilidade do repositório | Não sei se o remoto é público | Define se o item 1 é urgente ou pode esperar. |

## 2. Limpeza que não muda comportamento

- **Cenas:** `_Archive/` e `Sandbox/` já estão organizadas. Falta preparar o `git add` para o git reconhecer as movimentações como renomeações, e não como exclusões seguidas de arquivos novos.
- **Código comentado:** feito na branch `chore/remove-commented-code` (commit `501c139`). Compilação na Unity ainda não confirmada.
- **Métodos confirmados sem uso** em `LevelManager` (`goToNextLevel`, `goToEndGame`, `goToLevelN`, `getLevelN`, `setCurrentLevel(LevelData)`). Ver [dead-code.md](dead-code.md).
- **Scripts prováveis sem uso** (ver `dead-code.md`). Confirmar na Unity antes de remover.
- **Assets não usados:** ainda não verificados. Para cada pasta de assets, conferir se algum prefab, cena ou script referencia o GUID dos arquivos.
- **Build web no repositório:** `BuildWeb/` tem 17 arquivos versionados. Sugestão: tirar do repositório e publicar o build como *release* do GitHub, junto com a versão do código.

## 3. Mudanças que alteram comportamento (exigem decisão e documentação)

- **Pasta de saída dos dados:** `DatabaseToCsv` grava em `Application.dataPath + "/results/"`, ou seja, dentro de `Assets/`. Para distribuição, o ideal é uma pasta configurável, fora do projeto. Os nomes dos arquivos e as colunas não devem mudar.
- **Parâmetros dos assistentes:** estão nos `.asset` e são uma parte central do protocolo. Devem ficar documentados no README para o pesquisador conferir, o que já está parcialmente em `contexto.md`.
- **Dependência externa:** `com.daltonlima.core` é baixado do GitHub. Se o repositório sair do ar, o projeto não compila. Documentar ou guardar uma cópia.

## 4. Padrão de projeto proposto

```
Assets/
  Scenes/              cenas do build (Menu, SelectAssistant, TutorialPhase, LevelTraining)
    _Archive/          cenas antigas, fora do build
    Sandbox/           ambiente de teste, fora do build
  Scripts/             código com namespace Undercooked.* (mesma hierarquia de pastas)
  Resources/           dados carregados por Resources.Load (níveis, assistentes, ingredientes)
  Prefabs/, Art/, Audio/, Fonts/, Materials/, Shaders/   assets do jogo
  3rdParty/            pacotes de terceiros, só com licença confirmada
docs/
  contexto/            notas técnicas (não vai para o build)
  README.md            instruções para o pesquisador (ver seção 5)
```

Regras:

- Nada de dados de participantes dentro de `Assets/`.
- Nada de código comentado no repositório. Histórico fica no git.
- Pasta com `_` no começo (como `_Archive`) fica no topo do Project da Unity.
- Nomes sem espaço, em PascalCase (por exemplo, `Level1_1`, e não `Level1 1`).

## 5. README para pesquisadores (o que deve conter)

1. Versão da Unity (hoje `6000.6.6f1`; o README atual diz 2021 LTS, então precisa corrigir).
2. Como abrir o projeto e compilar o build WebGL.
3. Cenas do build e a ordem (ver print do Build Profiles de 2026-10-15).
4. Onde os dados são gravados e como trocar essa pasta.
5. Descrição de cada CSV (colunas e unidades).
6. Perfis dos assistentes e parâmetros.
7. Como a tag `protocolo-original` se relaciona com a coleta original.
8. Licença e créditos dos assets de terceiros.

## 5b. Distribuição web (sem Unity)

Estado verificado em 2026-10-15:

- `BuildWeb/` já tem um build WebGL (`index.html`, `Build/*.wasm`, `*.data`, `*.framework.js`). Ainda não foi testado num navegador.
- **Não há `.jslib` nem código de download no projeto.** Os CSVs são gravados em `Application.dataPath + "/results/"`. No WebGL esse caminho é um sistema de arquivos em memória, que some ao fechar a página. Pelo código, o participante na web não tem como entregar os dados ao pesquisador. Além disso, a pasta `results/` não existe no build, então `File.Create` pode falhar já no `Awake` de `DatabaseToCsv`. Isso ainda precisa ser testado no navegador.
- **Compressão:** `webGLCompressionFormat: 1` (Gzip). Hospedagens estáticas como GitHub Pages não enviam o cabeçalho `Content-Encoding` corretamente para arquivos `.gz`. Sugestão: desativar a compressão no Player Settings ou usar uma hospedagem que suporte.
- **Nome do produto:** `productName: Undercooked`, `companyName: DaltonLima`. Aparecem na página e no título do build.
- **Exposição do protocolo:** o build inclui os parâmetros dos assistentes (`.asset`), que dão os perfis experimentais. Se o link for público, participantes podem descobrir a condição do experimento.

Decisões tomadas em 2026-10-15:

- **Nome do produto:** `LetsCookProject` (`productName` e `companyName` em `ProjectSettings.asset`). Ver nota sobre o diff do arquivo abaixo.
- **Hospedagem:** GitHub Pages. O usuário aceitou que a configuração do jogo fique visível no build.
- **Branch:** continua sendo `chore/remove-commented-code`, a mesma em que estamos editando.
- **Dados:** download no navegador ao fim da sessão, com armazenamento intermediário no navegador (IndexedDB) para o caso de a página recarregar ou fechar antes do fim.

Implementação (ainda não testada num navegador):

- `Scripts/DataExport.cs`: caminho da pasta de resultados (`Assets/results` no editor, `persistentDataPath` no WebGL) e download de arquivos.
- `Plugins/WebGL/FileDownload.jslib`: cria um `Blob` e dispara o download no navegador.
- `FileManager.FlushToStorage()`: chama `JS_FileSystem_Sync` depois de cada escrita dos CSVs, para gravar no IndexedDB. Não é usado no log, para não sincronizar a cada linha.
- `DatabaseToCsv.DownloadResults()`: baixa `_levels.csv` e `_panas.csv` da sessão. Chamado no último botão do PANAS, em `PanasUI.NextPage`.

Limitações conhecidas:

- Se o participante fechar a aba antes do PANAS, o CSV fica no IndexedDB do navegador, mas não há download automático. Pode ser necessário um botão de download no menu.
- Cada recarga da página cria novos arquivos com outro timestamp. Um participante que recarregar no meio da sessão terá os dados divididos em arquivos diferentes.
- Vários downloads simultâneos podem fazer o navegador pedir permissão. Testar.
- `_logFile.txt` não é baixado. Fica só no navegador.

Nota sobre `ProjectSettings.asset`: o diff inclui muitas mudanças de versão da Unity 6 (`serializedVersion` 26 → 30), feitas pelo próprio editor ao salvar. Só as duas linhas de nome foram alteradas por mim.

Ajuste local (não versionar):

- `Packages/manifest.json` aponta `com.unity.pipeline` para `file:C:/Users/CabeloFr/UnityLocalPackages/com.unity.pipeline-0.8.0-exp.1.tgz`. Motivo: na rede da HP, o Unity não valida o certificado de `packages.unity.com` ("unable to get local issuer certificate"). O arquivo `.tgz` fica fora do repositório.
- Antes de commitar, restaurar a linha para `"com.unity.pipeline": "0.8.0-exp.1"`, ou deixá-la fora do commit. Caminho absoluto não funciona em outras máquinas.
- Solução definitiva: pedir ao TI da HP para não inspecionar o tráfego de `packages.unity.com` e `download.packages.unity.com`. Depois, voltar a linha original.
- CLI da Unity instalado em `C:\Users\CabeloFr\AppData\Local\Unity\bin\unity.exe` (versão 1.0.0-beta.13, a mais recente em 2026-10-15).

Verificado em 2026-10-15 (depois do ajuste local acima):

- `unity status --until-ready` respondeu `ready` (Editor 6000.6.6f1, Pipeline carregado).
- Console da Unity, lido pelo CLI: nenhum erro de compilação do código do projeto. Os erros `CS1061 Persist` de antes não aparecem mais.
- Único erro restante: busca do Package Manager com `unable to get local issuer certificate`. Afeta só a busca no registro, não os pacotes já carregados.
- Avisos existentes (não bloqueiam): `CS0618` (`FindObjectOfType` obsoleto em `DatabaseToCsv.cs`) e `UAC1010` (campos sem `[Serializable]` em `DatabaseToCsv`, `PanasUI`).

Compressão do build web (decisão 2026-10-15):

- Build com `Compression Format = Gzip` gera `web.data.gz` de 85 MB. Abaixo do limite de 100 MB por arquivo do GitHub Pages.
- Hospedagens estáticas (GitHub Pages, `http.server` do Python) não enviam `Content-Encoding: gzip`. Sem correção, o navegador falha com "Failed to parse binary data file ... still gzip-compressed".
- Correção: **Decompression Fallback** ligado (Project Settings → Player → WebGL → Publishing Settings), mantendo Gzip. A Unity descomprime no navegador.
- Não usar `Compression Format = Disabled`: o `.data` passaria de 100 MB e o Pages não aceita.
- Teste local: `python -m http.server 8000` dentro de `dist\web`, acessar `http://localhost:8000`. `file://` não funciona com WebGL.

Pendente:

- Testar o WebGL no navegador: gerar CSVs, download no fim do PANAS, recarga da página.
- Decidir sobre `FindObjectOfType` e `[Serializable]` (não urgente, não mexer sem testar).
- Testar no navegador: o build deve gerar os CSVs, o download deve funcionar, e a recarga da página deve manter os dados.
- Gerar novo build WebGL com o nome `LetsCookProject` e publicar no GitHub Pages.

## 5c. Pausado em 2026-10-15: peso do build e do repositório

Retomar depois. Diagnóstico já feito, decisões pendentes.

- **Repositório:** `origin` = `https://github.com/cfrancisco/LetCook.git`. O commit `6d72e7b` (version 2.0) está em `origin/master`, `origin/2.0` e `origin/1.0.1`, e inclui `BuildWeb/Build/BuildWeb.data` de 102,8 MB. O GitHub recusa arquivos acima de 100 MB, então esse blob está no histórico remoto. O `.git` local tem 216 MB empacotados.
- **EmojiParty:** 82,6 MB no repositório, 2,6 MB referenciados pela fase. Não entra no build, mas pesa no clone.
- **Build web:** `web.data.gz` 85 MB, `web.wasm.gz` 10 MB. Referenciados pela fase: `Art` 15,4 MB, `Audio` 4,2 MB, `Prefabs` 4,8 MB, `3rdParty` 2,2 MB. O resto vem de shaders URP, motor, código IL2CPP e fontes TMP (não medido daqui; relatório em Build Profiles → Build Report → Packed Assets).
- **Ações sem mudança visual ou sonora:** Managed Stripping `High`, Code Optimization `Size` no build final (`Build Times` para testes), shader stripping, remover `EmojiParty` e `CasualGameSounds` do repositório.
- **Ações com mudança de estímulo (precisam de decisão):** reduzir texturas (`Chef_Texture`, `PlateDirtyTexture`, `Chef_Model_HeadTexture`), compressão de áudio WebGL, desligar recursos do URP. Só como versão nova documentada.
- **Decisões pendentes:** (1) reescrever histórico para remover `BuildWeb/` e `EmojiParty/`, com force push (destrutivo, precisa de autorização explícita; confirmar se o repositório é público); (2) aceitar mudanças de estímulo como nova versão.

## 6. Ordem sugerida

1. Responder às decisões da seção 1 (principalmente o item 1 e o item 3).
2. Commitar a movimentação das cenas na branch, depois do `git add`.
3. Verificar na Unity que o build continua com as mesmas 4 cenas.
4. Remover os itens confirmados de dead code, um commit por tipo de mudança.
5. Verificar assets não usados e licenças.
6. Mudar a pasta de saída dos dados, num commit separado, com teste de que os nomes e colunas não mudam.
7. Escrever o README para pesquisadores.
8. Criar a tag `protocolo-original` e uma release com o build.
