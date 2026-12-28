const files={};
const f=(p,o,order,s)=>files[p]={overview:o,sections:s.map(([title,a,b,explanation])=>({title,lineRange:[a,b],explanation,tourOrder:order}))};

f('README.md',"Porta de entrada do repositório: apresenta o **Let's Cook** como *serious game* de indução emocional controlada e o **Undercooked** como o predecessor técnico. É a primeira parada do tour, porque explica por que as mecânicas do jogo existem.",1,[
['Protocolo e racional experimental',1,23,"Define o projeto (com o registro CAAE) e o objetivo: manipular estados emocionais por meio de agentes de IA em uma simulação de cozinha com pressão de tempo. A manipulação é operacionalizada pela variação do comportamento do assistente."],
['Game design e ambiente',26,72,"Rodadas de **60 segundos**, um participante cooperando com um assistente, pontuação de 0 a 3 estrelas, quatro estações e duas receitas (tomate com tomate, cebola com cebola). O escopo pequeno favorece o controle experimental. Observe que o README cita Unity 2021 LTS, enquanto `contexto.md` registra uma versão mais nova."],
['Perfis do assistente',76,115,"A variável independente: **Facilitator**, **Neutral** (controle) e **Detractor**. Cada um difere em velocidade, cooperação e emojis. No código, eles correspondem a `PersonalityType` Good, Neutral e Bad."],
['Undercooked, o predecessor',119,160,"Recriação sem fins comerciais de Overcooked, feita como exercício de arquitetura. A lista de sistemas (`Interactable`, `IPickable`, pick/drop contextual, corte, cozimento) é um bom mapa das classes que você vai encontrar."],
['Técnicas e ferramentas',164,199,"Cita Coroutines, `async/await`, *pattern matching*, Input System orientado a eventos, Cinemachine e LeanTransition. Fecha explicando que o Let's Cook estende essa base para pesquisa experimental."]
]);

f('docs/contexto/contexto.md',"Nota de contexto que liga o protocolo do README ao código: perfis com seus parâmetros, mapa de pastas, fluxo de cenas, dados coletados e versões. Use como índice antes de abrir os scripts; os fatos sobre build e git são um retrato de quando a nota foi escrita.",1,[
['Objetivo e origem',1,11,"Resume o jogo, a variável independente (perfil do assistente) e a origem técnica no Undercooked, de onde vem a arquitetura de interação e estados."],
['Perfis e parâmetros',13,32,"Mapeia os perfis do README para o enum `PersonalityType` e para os cinco assistentes, com velocidade e probabilidade de dormir. \"Dormir\" é deixar de ajudar naquela ação (`AssistentModel.nextShouldHelp`), o mecanismo de sabotagem sutil do perfil Bad."],
['Arquitetura e padrões',34,54,"Mapa das pastas de `Assets/Scripts/` e dos padrões recorrentes: `Singleton<T>`, `ScriptableObject` usado como singleton, eventos estáticos e coroutines com `async/await`."],
['Fluxo de cenas',56,68,"Menu, seleção do assistente, tutorial escrito, treino e níveis. O ponto não óbvio é que `LevelTraining` é a única cena de jogo no build e roda todos os níveis."],
['Dados e coleta',70,77,"Descreve os arquivos gerados por sessão (níveis, PANAS e log) e o `FileManager`, que sincroniza o sistema de arquivos no WebGL. Alerta que há sessões reais de participantes, dados sensíveis que não devem ser copiados nem publicados."],
['Versões e histórico',79,101,"Registra a versão do Unity, os pacotes, o alvo WebGL e a evolução do git. Os commits de refatoração por namespace explicam os `Undercooked.*` presentes no código."]
]);

f('Assets/Scripts/UI/MenuPanelUI.cs',"Singleton de UI que centraliza pausa, fim de fase com estrelas, link do TCLE e a sequência de autorrelato emocional. Quase toda a API é estática e acessa `Instance`, o que permite que outros scripts e botões a chamem sem referência direta.",2,[
['Campos, eventos e TCLE',14,77,"Referências serializadas para cada painel (pausa, feedback, SAM, EmojiGrid, bem/mal, PANAS, game over) e para as estrelas. Os delegates estáticos `OnResumeButton` e afins são declarados, mas neste arquivo as invocações estão comentadas. `tcleURL` aponta para o formulário do termo de consentimento."],
['Inicialização e título',79,116,"`Awake` cacheia os `CanvasGroup` usados nos fades e faz asserts apenas no Editor. `AnimationUp` reduz o título pela metade e usa LeanTransition com `LeanEase.Bounce` para voltar ao tamanho normal."],
['Botões e coleta inicial',136,168,"Reiniciar recarrega a cena de jogo via `LevelManager` e sair chama `Application.Quit`. `HandleStartTrainButton` abre primeiro a caixa de humor: o estado emocional é coletado antes do treino, servindo de linha de base."],
['Gravação do autorrelato',170,203,"`SendBemMalToDatabase` apenas fecha os painéis e não usa os valores recebidos. Já `SendEmojigridToDatabase` chama `setEmotionFeedback` e `writeCSV`, e decide o próximo passo pela cena ativa: no `Menu` avança o fluxo; nas demais mostra o game over."],
['Navegação entre fases',205,253,"`NextLevel` manda para o tutorial quando o índice é 0 e, caso contrário, para a seleção de assistente. Também abre o TCLE no navegador e volta ao menu, escondendo o painel PANAS quando necessário."],
['Sequência dos instrumentos',255,294,"Cada método liga uma camada (EmojiGrid, SAM ou bem/mal) e desliga as outras. Atenção a `HandleGoToFeedbackMenu`: além de abrir a coleta, ele chama `UpToNextLevel`, então a progressão de nível acontece aqui."],
['Pausa e retomada',297,332,"Pausar zera `Time.timeScale`, define o botão selecionado no `EventSystem` (necessário para navegar por teclado) e faz o fade. `Unpause` desativa o painel imediatamente e restaura o `timeScale` ao fim da transição, que presumivelmente avança em tempo real."],
['Menu de game over',334,364,"Funciona como *toggle*: se o painel está fechado, fecha a pausa, congela o tempo, exibe o painel e calcula as estrelas; se já está aberto, esconde e retoma o tempo."],
['Cálculo das estrelas',366,409,"Lê a pontuação e os três limiares do `LevelData`, zera a escala das estrelas e anima de zero a três com `JoinTransition`, o que as encadeia em sequência. O próprio comentário TODO reconhece que essa lógica poderia sair da UI de menu."]
]);

f('Assets/Scripts/Player/TutorialHandler.cs',"Controla o tutorial escrito: troca de páginas por teclado ou botões e, na última, segue para a seleção do assistente. É a etapa de instrução padronizada antes do treino.",2,[
['Páginas e assinaturas de input',7,27,"Guarda as páginas, o índice atual e o som de clique. `_moveAction` e `_startAtPlayerAction` apontam para a **mesma** ação `Move`, apesar do nome da segunda; os dois handlers são assinados nela."],
['Leitura das teclas',29,59,"O handler converte o controle em `KeyControl` e compara o nome da tecla. `A` volta e `D` avança. Como o código assina só `Move`, os ramos `Enter` e `Space` só disparariam se essa ação tivesse essas teclas; em `Undercooked.inputactions` ela tem apenas WASD e setas. O cast também pressupõe que o input venha de um teclado."],
['Avançar e voltar páginas',62,92,"`NextPage` toca o som e, se está na última página, sai do tutorial. `PreviousPage` trava no índice 0 em vez de dar a volta."],
['Saída para a seleção',94,100,"Desassina os handlers antes de carregar a cena, mas remove `HandleMoveTutorial` das duas referências e nunca `HandleEnterTutorial`, que continua assinado na ação."]
]);

f('Assets/Scripts/CharacterSelection.cs',"Tela em que se escolhe o assistente, ou seja, a condição experimental. Mostra apelido e jogos restantes, salva a escolha, registra o modelo no CSV e carrega a cena de jogo.",2,[
['Estado e input',9,35,"O array `characters` contém os objetos dos assistentes. `Awake` mostra o primeiro e assina `Move` para navegar e `Start@Player` para confirmar."],
['Exibição dos dados',37,57,"Ativa o personagem e lê seu `AssistentModel` a partir do `AssistantController`. O texto trata zero, singular e plural dos jogos disponíveis."],
['Handlers de teclado',59,86,"`A`/seta esquerda e `D`/seta direita navegam; `Space` ou `Enter` confirmam. Note que, em `Undercooked.inputactions`, `Start@Player` é ligada a Enter e Escape, então com esse asset `Space` não chegaria por aqui."],
['Navegação circular',89,114,"Desativa o personagem atual e avança com aritmética modular (ou soma o tamanho ao voltar de 0), atualizando o texto e tocando o som."],
['Confirmação e início do jogo',116,154,"Salva o índice em `PlayerPrefs` e bloqueia assistentes sem jogos. Fora do treino (índice diferente de 0), consome um jogo com `reduceOneGame`. Depois desassina o input, informa o modelo a `DatabaseToCsv` e chama `LoadGameScene`. `HandleGoToMenu` volta ao menu."]
]);

f('Assets/Scripts/Managers/GameManager.cs',"Orquestra uma fase: avisos iniciais, pedidos, tutorial, cronômetro, pontuação, devolução de pratos e encerramento. Conecta-se aos demais sistemas principalmente por eventos estáticos.",3,[
['Dependências, constantes e pontuação',16,50,"Herda de `Singleton<T>` e exige um `OrderManager`. Define 20 pontos por prato, 10 de penalidade e 3 s para o prato voltar. O setter privado de `Score` dispara `OnScoreUpdate` com o total e o delta, de modo que a UI não precisa consultar o valor a cada frame."],
['Eventos da fase',52,76,"Declara os eventos estáticos (contagem, pontuação, notificação, fim de tempo, início de fase). `Awake` valida referências só no Editor. `OnDisplayNotification` e `OnTimeIsOver` são declarados, mas não são disparados neste arquivo."],
['Arranque do game loop',78,103,"`Start` é `async void` e aguarda `GameLoop`: troca a câmera dolly, espera 3 s com `Awaitable.WaitForSecondsAsync` e busca o nível atual no `LevelManager`."],
['Início do nível',106,152,"Zera pontos, define o tempo e exibe \"Pronto?\" e \"Vai!\" antes de iniciar pedidos e tutorial, garantindo um começo padronizado. Depois assina a pausa e liga o cronômetro. O `InputController` atual não chama `SubscribePlayerActions`, então `OnStartPressedAtPlayer` não é disparado por ele; a pausa por ESC vem do `PlayerController`."],
['Eventos, pontuação e pausa',154,197,"Assina em `OnEnable` e desassina em `OnDisable`, evitando referências penduradas em eventos estáticos. Entrega soma base mais gorjeta; expiração subtrai. `Pause` e `Unpause` apenas delegam ao mesmo *toggle* do `MenuPanelUI`."],
['Prato entregue',199,213,"Ao receber um prato, confere os ingredientes com os pedidos, esvazia-o e o devolve à bandeja após 3 s. A chamada `SetDirty` está comentada: a mecânica de louça suja está desativada aqui, embora o método se chame `AddDirtyPlate`."],
['Cronômetro e fim de fase',215,252,"A coroutine decrementa `TimeRemaining` a cada segundo e emite `OnCountdownTick`; como usa `WaitForSeconds`, para quando `timeScale` é 0. `TimeOver` avisa, abre o feedback de dificuldade e limpa os pedidos. Repare que ele remove `OnStartPressedAtMenu`, mas a assinatura feita foi em `OnStartPressedAtPlayer`."]
]);

f('Assets/Scripts/Managers/LevelManager.cs',"`ScriptableObject` usado como singleton para guardar os níveis e o índice atual e para trocar de cena. Os campos estáticos carregam a progressão de uma cena para a outra.",3,[
['Nomes de cenas e estado',12,26,"Array de 12 `LevelData`, nomes das cenas e índice/nível atual estáticos. `GameSceneName` e `TrainingSceneName` são iguais (`LevelTraining`): a mesma cena roda treino e jogo."],
['Carregamento dos níveis',28,57,"Carrega os assets de `Resources/Levels`. A posição 0 é o treino, de 1 a 10 são os níveis e a 11 repete o treino."],
['Obtenção do singleton',58,74,"Tenta achar uma instância existente com `FindObjectOfType` (útil após recompilar em Play Mode) e, se não houver, cria com `CreateInstance` e chama `StartLevels`."],
['Avanço de nível',76,84,"Grava a pontuação no `LevelData` que acabou e incrementa o índice. Não há verificação de limite do array."],
['Carregamento de cenas',87,137,"Um método por cena. `LoadTutorialScene` zera o índice. `LoadGameScene` limpa e identifica o nível no `DatabaseToCsv` antes de carregar; os dois ramos do `if` levam hoje à mesma cena. `ReloadGameScene` reaproveita esse caminho."],
['Consulta e saltos de nível',140,177,"Getters e setters do nível atual e saltos para um índice. Em `goToNextLevel`, quando o índice é 10, `goToEndGame` só registra um log e a execução continua incrementando."]
]);

f('Assets/Scripts/Player/PlayerController.cs',"Controla o cozinheiro do participante: input, movimento, pegar e soltar, animações, pausa e o pedido de ajuda ao assistente pela bancada do meio. É o principal ponto de contato entre a ação do participante e a manipulação experimental.",4,[
['Referências e configuração',15,74,"Agrupa referências de física, animação, ações de input, diálogo, áudio e parâmetros de dash e velocidade. Os parâmetros do Animator são convertidos em hash uma única vez com `Animator.StringToHash`."],
['Inicialização e ativação',76,134,"`Awake` resolve as ações pelo nome e aplica a cor do jogador. `Start` ativa o controle; `ActivatePlayer` e `DeactivatePlayer` ligam e desligam input e seletor. Os eventos das bancadas são assinados em `OnEnable`/`OnDisable`."],
['Assinaturas de eventos',136,177,"A flag `_hasSubscribedControllerEvents` evita assinatura dupla. `PickUp` vai para `HandleChoices`, `Interact` para `HandleInteract` e `PauseGame` para `HandlePause`. A linha do dash está comentada, portanto ele não é acionado."],
['Animações de corte e limpeza',179,232,"Como os eventos de `ChoppingBoard` e `Sink` são estáticos, cada handler confere se o evento é para este jogador antes de animar. `HandleDash` e `typeElementHandled` não são usados nas assinaturas atuais."],
['Decisão pela bancada do meio',235,297,"Fora da bancada `isMiddle`, a ação é um pick/drop comum. Nela, se está vazia (`isInMyHand` verdadeiro, apesar do nome), o jogador coloca o item; se tem algo, o mesmo botão vira **pedido de ajuda**. Também atualiza flags do `TutorialManager`. Se não houver interagível próximo, `interactable.GetComponent` lança `NullReferenceException`."],
['Pedido de ajuda à IA',306,397,"Cria um `Request` cujo tipo depende do nome do objeto (`Tomato(Clone)`, `Onion(Clone)`, `Plate`), mostra a fala, toca o áudio e entrega a `RequestController.HandleAsking`. A fala fecha após 6 s. O `catch` genérico engole o erro e só registra um log."],
['Pegar e soltar itens',415,486,"Com as mãos vazias, pega um `IPickable` solto ou retira do slot (a `CookingPot` é bloqueada). Carregando algo, solta no chão se não há bancada, ou tenta `TryToDropIntoSlot`, que pode recusar; nesse caso o item continua na mão."],
['Input de interação e pausa',488,555,"Limiares de 0.3 transformam o eixo em -1, 0 ou 1. `Interact` chama o objeto destacado e ESC abre a pausa. `Update` reposiciona a caixa de diálogo acima do jogador e relê a direção."],
['Movimento, rotação e dash',399,412,"A coroutine `Dash` aplica força, partículas e som e controla duração e *cooldown*. Permanece no código, mas sem assinatura de input."],
['Física no FixedUpdate',557,630,"`FixedUpdate` define `linearVelocity` diretamente (normalizada, para a diagonal não ser mais rápida), alimenta o parâmetro de velocidade do Animator e gira o personagem com `Slerp`. `CalculateInputDirection` repete a lógica de limiares de `HandleMove`."]
]);

f('Assets/Scripts/Player/InteractableController.cs',"Decide qual objeto está em foco: mantém os `Interactable` dentro do trigger do jogador e destaca o mais próximo. `PlayerController` consulta `CurrentInteractable` para agir.",4,[
['Estado e propriedade atual',10,25,"Usa um `HashSet` para evitar duplicatas e um `playerPivot` (o próprio transform, se não configurado). `CurrentInteractable` pode ser nulo, como indica `[CanBeNull]`."],
['Entrada e saída do alcance',27,52,"Os callbacks de trigger adicionam e removem candidatos. `Remove` existe porque um item pego deixa de ser candidato sem necessariamente disparar `OnTriggerExit`."],
['Troca do destaque',54,67,"A cada `FixedUpdate` recalcula o mais próximo e só mexe no highlight quando ele muda. O operador `?.` ignora a checagem especial de nulo do Unity para objetos destruídos, um detalhe a ter em mente."],
['Busca do mais próximo',69,85,"Varredura linear pela distância ao pivot. O critério é só a distância, sem considerar a orientação do jogador."]
]);

f('Assets/Scripts/Player/InputController.cs',"Ponte com o `PlayerInput` para eventos de dispositivo e de pausa/start. Boa parte da classe é resquício da troca de avatares do Undercooked e está comentada ou sem uso.",4,[
['Tipos, campos e delegates',10,46,"Enum para até quatro jogadores, referências e os delegates `OnStartPressedAtMenu` e `OnStartPressedAtPlayer`, nos quais o `GameManager` se inscreve."],
['Controle de avatar desativado',47,69,"O código de ativar e desativar jogadores está comentado, e `TogglePlayerController` ficou vazio."],
['Eventos do PlayerInput',71,93,"Em `OnEnable`/`OnDisable` assina perda e recuperação de dispositivo e `onActionTriggered`."],
['Assinatura de Start',95,128,"`SubscribePlayerActions` ligaria `Start@Player` ao delegate, mas só é chamado por um método comentado no fim do arquivo. No código atual, essa assinatura não acontece."],
['Handlers e métodos comentados',130,186,"Repassam os eventos de start e tratam dispositivo apenas com logs (há TODOs para pausar o jogo). A troca de action map está toda comentada."]
]);

f('Assets/Settings/Undercooked.inputactions',"Asset JSON do Unity Input System com os mapas `PlayerControls` e `UI`. Os scripts acessam essas ações pelo nome, então renomear uma ação aqui quebra o código em runtime.",4,[
['Ações de PlayerControls',5,80,"Declara `Move` (Vector2), `PickUp`, `Interact`, `Start@Player`, `Dialog`, `PauseGame` e os cliques. `PauseGame` é `PassThrough` com `expectedControlType` Vector2, embora esteja ligada a uma tecla."],
['Binding de movimento',81,180,"Composite `Dpad` que aceita WASD e setas. Com `mode=1`, o valor é digital, sem normalização da diagonal; a normalização é feita no `PlayerController`."],
['Teclas de ação',181,291,"Espaço ou V pegam e soltam (e pedem ajuda na bancada do meio); Ctrl ou B interagem; Enter ou Escape são `Start@Player`; K é `Dialog`; Escape também é `PauseGame`; e há os botões do mouse."],
['Mapa de UI',293,387,"Ações padrão de navegação de interface: `Navigate`, `Submit`, `Cancel`, ponteiro, cliques, scroll e dispositivos rastreados."],
['Bindings de UI',388,808,"Ligações dessas ações a gamepad, joystick, teclado, mouse, caneta, touch e XR."],
['Control schemes',810,839,"Define os esquemas `Keyboard&Mouse` (teclado e mouse) e `Gamepad`. O movimento de jogo não tem binding de gamepad neste arquivo."]
]);

f('Assets/Scripts/Model/Interactable.cs',"Classe base abstrata de tudo que pode ser destacado e receber ou fornecer itens (bancadas, caixas, lixeira etc.). Junto com `IPickable`, forma o contrato central da cozinha.",5,[
['Contrato e estado',8,24,"Exige um `Collider` (para entrar no trigger do jogador) e guarda o `slot` onde itens ficam, o `CurrentPickable` e o último jogador que interagiu."],
['Cache dos meshes',26,56,"`Awake` é `virtual` para as subclasses estenderem. Os `MeshRenderer` são coletados recursivamente, ignorando o filho `Slot`, para que o destaque não dependa do item apoiado."],
['Ocupação inicial do slot',58,66,"Descobre itens já colocados na cena pelo Editor, procurando um `IPickable` entre os filhos do slot."],
['Destaque via property block',68,77,"Usa `MaterialPropertyBlock` com a propriedade `Highlight_`, evitando criar cópias de material por objeto. Um mesh nulo encerra o laço com `return`, sem processar os demais."],
['Métodos virtuais e abstratos',79,104,"`Interact` registra o jogador; o highlight se propaga ao item apoiado quando ele também é um `Interactable`. `TryToDropIntoSlot` e `TryToPickUpFromSlot` são abstratos: cada estação define suas próprias regras de aceitação."]
]);

// ordena por linha e corta excesso de secoes
for(const v of Object.values(files)) v.sections.sort((a,b)=>a.lineRange[0]-b.lineRange[0]);
const pc=files['Assets/Scripts/Player/PlayerController.cs'].sections;
if(pc.length>10) throw new Error('secoes '+pc.length);
pc.find(s=>s.lineRange[0]===399).title='Coroutine de dash';
pc.find(s=>s.lineRange[0]===557).title='Movimento físico e rotação';

const fs=require('fs');
const want=require('./lessons-1.json').map(x=>x.filePath);
for(const p of want) if(!files[p]) throw new Error('falta '+p);
for(const [p,v] of Object.entries(files)){
 const n=fs.readFileSync(p,'utf8').split('\n').length; let last=0;
 if(v.sections.length<2||v.sections.length>10) throw new Error('n '+p);
 for(const {lineRange:[a,b]} of v.sections){ if(a<=last||b<a||b>n) throw new Error(p+' '+a+'-'+b); last=b;}
}
fs.writeFileSync('.ua/intermediate/code-lessons.detailed.1.json',JSON.stringify({version:1,generatedAt:new Date().toISOString(),files},null,2));
console.log(Object.keys(files).length);
