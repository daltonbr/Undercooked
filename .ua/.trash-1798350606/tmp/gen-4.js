const fs=require('fs');const nodes=[],edges=[];
const S='Assets/Scripts/';
const P={cam:S+'Managers/CameraManager.cs',gm:S+'Managers/GameManager.cs',om:S+'Managers/OrderManager.cs',soft:S+'Managers/SoftGameManager.cs',ord:S+'Model/Order.cs',inp:S+'Player/InputController.cs',cd:S+'UI/CountdownUI.cs',dc:S+'UI/DeliverCountertopUI.cs',nt:S+'UI/NotificationUI.cs',oui:S+'UI/OrderUI.cs',pan:S+'UI/OrdersPanelUI.cs',sc:S+'UI/ScoreUI.cs'};
const c=n=>n>200?'complex':n>50?'moderate':'simple';
function file(k,summary,tags,cx,ln){const n={id:'file:'+P[k],summary,tags,complexity:cx};if(ln)n.languageNotes=ln;nodes.push(n)}
function sym(t,k,name,summary,tags,cx='simple',ln){const n={id:`${t}:${P[k]}:${name}`,summary,tags,complexity:cx};if(ln)n.languageNotes=ln;nodes.push(n)}
const C=(k,n,s,t,x,l)=>sym('class',k,n,s,t,x,l), F=(k,n,s,t,x,l)=>sym('function',k,n,s,t,x,l);

file('cam','Controla as câmeras Cinemachine da fase (foco no avatar e dolly de apresentação) e o efeito de estrela que acompanha a transição. Contém logs temporários [CamDebug] para investigar um bug de câmera.',['camera','cinemachine','manager','debug'],'moderate');
C('cam','CameraManager','Alterna entre as câmeras virtuais do jogador e a dolly camera, movendo o ParticleSystem de destaque.',['camera','cinemachine','component'],'moderate');
F('cam','Awake','Valida referências, liga o efeito de estrela e guarda os transforms seguidos pelas câmeras virtuais.',['inicializacao','camera','unity-lifecycle']);
F('cam','LogCameraStateForDebug','Coroutine temporária que registra o estado das câmeras a cada segundo durante 30 s.',['debug','coroutine','camera']);
F('cam','FocusFirstPlayer','Ponto de entrada público que foca a câmera no primeiro jogador.',['camera','api-publica','foco']);
F('cam','SwitchFocus','Desativa a dolly camera e ativa a câmera virtual do índice de jogador informado; apenas o primeiro jogador é tratado.',['camera','foco','estado'],'moderate');
F('cam','SwitchDollyCamera','Desativa as câmeras de jogador e ativa a dolly camera e seu alvo.',['camera','transicao','apresentacao']);

file('gm','Orquestra o ciclo da fase: carrega o LevelData atual, exibe os avisos iniciais, inicia pedidos e tutorial, controla cronômetro e pontuação e encerra a partida abrindo o feedback.',['game-loop','manager','singleton','pontuacao','event-handler'],'complex','Combina async/await (Awaitable) com coroutines e expõe o estado à UI por eventos estáticos C#.');
C('gm','GameManager','Singleton central da fase que publica eventos de cronômetro, pontuação, início e fim e reage a entregas e expirações de pedidos.',['singleton','game-loop','manager','eventos'],'complex');
F('gm','Awake','Valida no editor as referências serializadas obrigatórias.',['inicializacao','validacao','unity-lifecycle']);
F('gm','GameLoop','Ativa a dolly camera, aguarda 3 s e inicia a fase atual obtida do LevelManager.',['game-loop','async','fase']);
F('gm','StartLevelAsync','Prepara a fase: nome, câmera, pontuação, tempo, avisos, geração de pedidos, tutorial, pausa e cronômetro.',['fase','inicializacao','async'],'moderate');
F('gm','DisplayInitialNotifications','Exibe em sequência os avisos "Pronto?" e "Vai!".',['notificacao','async','ui']);
F('gm','HandleOrderDelivered','Soma à pontuação o valor base do prato mais a gorjeta.',['event-handler','pontuacao','pedido']);
F('gm','HandlePlateDropped','Confere o prato entregue contra os pedidos, esvazia o prato e agenda seu retorno.',['event-handler','entrega','prato']);
F('gm','ReturnPlateDirty','Coroutine que devolve o prato ao DishTray após o tempo de espera; a mecânica de sujeira está desativada.',['coroutine','prato','entrega']);
F('gm','CountdownTimer','Coroutine que decrementa o tempo restante a cada segundo, emite o tick e encerra a fase ao zerar.',['coroutine','cronometro','eventos']);
F('gm','TimeOver','Encerra a fase: avisa o tempo esgotado, abre o menu de feedback de dificuldade e para os pedidos.',['fim-de-fase','async','feedback'],'moderate');

file('om','Gera pedidos em intervalos a partir do LevelData, reaproveita-os em pool, confere os pratos entregues e calcula a gorjeta.',['pedidos','manager','object-pool','eventos'],'moderate');
C('om','OrderManager','Gerencia o ciclo de vida dos pedidos e publica os eventos de criação, expiração e entrega.',['pedidos','object-pool','eventos','manager'],'moderate');
F('om','Init','Define o nível, limpa a lista de pedidos e inicia a coroutine geradora.',['inicializacao','pedidos','coroutine']);
F('om','StopAndClear','Interrompe a geração de pedidos e esvazia a lista ativa.',['pedidos','fim-de-fase','limpeza']);
F('om','TrySpawnOrder','Cria um pedido aleatório do pool se houver vaga, com tempo extra proporcional aos pedidos ativos.',['pedidos','spawn','object-pool'],'moderate');
F('om','TrySpawnFirstOrder','Instancia o primeiro pedido do nível fora do gerador, permitindo controle externo da criação.',['pedidos','spawn','api-publica']);
F('om','CheckIngredientsMatchOrder','Compara os ingredientes do prato com os pedidos pendentes por ordem de chegada e conclui o primeiro compatível, com gorjeta.',['pedidos','validacao','entrega','gorjeta'],'moderate');
F('om','CalculateTip','Calcula gorjeta de 0 a 6 conforme a fração de tempo restante do pedido.',['gorjeta','pontuacao','calculo']);

file('soft','Singleton remanescente de um fluxo de menu; o Start apenas aguarda 1 s e o código de controle de menu está comentado.',['singleton','manager','codigo-legado'],'simple');
C('soft','SoftGameManager','Singleton que valida o InputController e mantém um fluxo de menu principal inativo.',['singleton','menu','codigo-legado']);
F('soft','StartMainMenuAsync','Método de inicialização do menu principal praticamente vazio, com a lógica original comentada.',['menu','async','codigo-legado']);

file('ord','Modela um pedido ativo, com contagem regressiva, estado de entrega e eventos de alerta, atualização, expiração e conclusão.',['data-model','pedidos','cronometro','eventos'],'moderate','Eventos C# de instância notificam a UI. StopCoroutine recebe um novo IEnumerator, o que não interrompe a coroutine já em execução.');
C('ord','Order','MonoBehaviour que representa um pedido e controla seu tempo, reiniciando a contagem quando expira.',['data-model','pedidos','cronometro'],'moderate');
F('ord','Setup','Associa o OrderData, registra a chegada, soma o tempo inicial e começa a contagem.',['inicializacao','pedidos','cronometro']);
F('ord','CountdownCoroutine','Decrementa o tempo por frame, dispara o alerta nos 10 s finais e a expiração ao zerar, depois reinicia.',['coroutine','cronometro','eventos'],'moderate');
F('ord','SetOrderDelivered','Registra o tempo restante, marca como entregue, tenta parar a contagem e notifica os assinantes.',['pedidos','entrega','eventos']);

file('inp','Ponte com o PlayerInput do Unity Input System: assina eventos de dispositivo e ações e expõe delegates de botão Start. Grande parte da troca de controles está comentada.',['input','input-system','event-handler','player'],'moderate');
C('inp','InputController','Componente que escuta o PlayerInput e repassa o Start por delegates, além de registrar perda e retorno de dispositivo.',['input','component','eventos'],'moderate');
C('inp','PlayerControllerIndex','Enum dos índices de controlador de jogador, de None a Fourth.',['enum','type-definition','player']);
F('inp','SubscribeInputEvents','Assina os eventos de perda, retorno e ação do PlayerInput.',['input','eventos','assinatura']);
F('inp','UnsubscribeInputEvents','Remove as assinaturas dos eventos do PlayerInput.',['input','eventos','limpeza']);
F('inp','Action','Callback público que apenas registra um log ao acionar a ação.',['input','callback','debug']);

file('cd','HUD do cronômetro da fase: aparece no início, mostra o tempo em m:ss a cada tick e some no fim.',['ui','component','cronometro','hud'],'simple');
C('cd','CountdownUI','Assina os eventos do GameManager e atualiza o texto e a visibilidade do cronômetro.',['ui','cronometro','event-handler'],'moderate');
F('cd','Awake','Obtém o CanvasGroup, valida referências e inicia o painel invisível.',['inicializacao','ui','unity-lifecycle']);

file('dc','Feedback flutuante no balcão de entrega, avisando gorjeta recebida ou falta de prato.',['ui','component','feedback','animacao'],'moderate');
C('dc','DeliverCountertopUI','Reage a entregas e à falta de prato exibindo texto animado que sobe e desaparece.',['ui','event-handler','feedback'],'moderate');
F('dc','Awake','Obtém o texto filho e o CanvasGroup e valida as referências.',['inicializacao','ui','unity-lifecycle']);
F('dc','ScrollAndFadeText','Posiciona o texto com as cores dadas e anima subida e desaparecimento com LeanTransition.',['animacao','ui','feedback']);

file('nt','Exibe avisos centrais temporizados na tela por um método estático assíncrono, recuperando a referência ao texto caso tenha sido destruída na troca de cena.',['ui','notificacao','async','component'],'simple');
C('nt','NotificationUI','Componente de notificações centrais com referência estática ao TextMeshProUGUI.',['ui','notificacao','component']);
F('nt','DisplayCenterNotificationAsync','Mostra uma mensagem colorida pelo tempo informado e depois a apaga.',['notificacao','async','api-publica']);

file('oui','Cartão visual de um pedido no HUD: imagens dos ingredientes, barra de tempo, sons e animações de entrada, alerta, expiração e entrega.',['ui','pedidos','animacao','component','audio'],'complex','Animações encadeadas com a API fluente do LeanTransition e material duplicado por cartão para colorir sem afetar os demais.');
C('oui','OrderUI','Representa visualmente um Order e reage aos seus eventos com animações e sons.',['ui','pedidos','animacao','event-handler'],'complex');
F('oui','Awake','Obtém referências, guarda a posição do painel inferior, duplica o material e valida no editor.',['inicializacao','ui','unity-lifecycle'],'moderate');
F('oui','DuplicateMaterial','Clona o material das imagens para permitir coloração independente por cartão.',['material','ui','renderizacao']);
F('oui','Setup','Liga o cartão a um pedido, posiciona fora da tela, define sprites e assina os eventos.',['inicializacao','pedidos','ui'],'moderate');
F('oui','SlideInSpawn','Anima a entrada do cartão com rotação, escala elástica, sons e painel de ingredientes.',['animacao','ui','audio'],'moderate');
F('oui','SlideLeft','Desliza o cartão para uma nova posição horizontal ao reagrupar o painel.',['animacao','ui','layout']);
F('oui','ShakeAsync','Treme o painel em intervalos enquanto o alerta de tempo estiver ativo.',['animacao','async','alerta'],'moderate');
F('oui','RotateAlertBasePanelAsync','Balança e pisca o cartão na cor informada, tocando um som opcional.',['animacao','async','feedback'],'moderate');

file('pan','Painel que cria cartões de pedido a partir de um pool, posiciona-os lado a lado e os reagrupa após entregas.',['ui','pedidos','object-pool','layout'],'moderate');
C('pan','OrdersPanelUI','Gerencia os OrderUI ativos, assinando a criação de pedidos do OrderManager.',['ui','object-pool','event-handler'],'moderate');
F('pan','HandleOrderSpawned','Obtém um cartão do pool, associa ao pedido e anima a entrada à direita do último.',['event-handler','pedidos','spawn']);
F('pan','GetRightmostXFromLastElement','Calcula a posição horizontal livre após o último cartão não entregue.',['layout','ui','calculo'],'simple');
F('pan','RegroupPanelsLeft','Devolve ao pool os cartões entregues e desliza os restantes para a esquerda.',['layout','object-pool','ui']);

file('sc','HUD de pontuação: mostra o total e anima a variação positiva ou negativa a cada atualização.',['ui','pontuacao','animacao','hud'],'moderate');
C('sc','ScoreUI','Assina os eventos do GameManager e atualiza e anima a pontuação.',['ui','pontuacao','event-handler'],'moderate');
F('sc','Awake','Guarda a posição inicial do texto animado, valida referências e oculta o painel.',['inicializacao','ui','unity-lifecycle']);
F('sc','HandleScoreUpdate','Atualiza o total e dispara o texto animado com cores conforme o sinal da variação.',['event-handler','pontuacao','ui']);
F('sc','ScrollAndFadeText','Anima o delta de pontos com pulso de escala, subida e desaparecimento.',['animacao','ui','feedback']);

const ids=new Set(nodes.map(n=>n.id));
const fn=(k,n)=>`function:${P[k]||k}:${n}`;
const call=(a,b)=>edges.push({source:a,target:b,type:'calls',direction:'forward',weight:0.8});
call(fn('gm','GameLoop'),fn('cam','SwitchDollyCamera'));
call(fn('gm','GameLoop'),fn(S+'Managers/LevelManager.cs','getCurrentLevel'));
call(fn('gm','GameLoop'),fn(S+'DebugUndercooked.cs','DumpToConsole'));
call(fn('gm','GameLoop'),fn('gm','StartLevelAsync'));
call(fn('gm','StartLevelAsync'),fn('cam','FocusFirstPlayer'));
call(fn('gm','StartLevelAsync'),fn('gm','DisplayInitialNotifications'));
call(fn('gm','StartLevelAsync'),fn('om','Init'));
call(fn('gm','StartLevelAsync'),fn(S+'Managers/TutorialManager.cs','Init'));
call(fn('gm','DisplayInitialNotifications'),fn('nt','DisplayCenterNotificationAsync'));
call(fn('gm','HandlePlateDropped'),fn('om','CheckIngredientsMatchOrder'));
call(fn('gm','HandlePlateDropped'),fn(S+'Appliances/Plate.cs','RemoveAllIngredients'));
call(fn('gm','ReturnPlateDirty'),fn(S+'Appliances/DishTray.cs','AddDirtyPlate'));
call(fn('gm','TimeOver'),fn('nt','DisplayCenterNotificationAsync'));
call(fn('gm','TimeOver'),fn(S+'UI/MenuPanelUI.cs','GoFeedbackDifficultMenu'));
call(fn('gm','TimeOver'),fn('om','StopAndClear'));
call('file:'+P.gm,fn(S+'UI/MenuPanelUI.cs','PauseUnpause'));
call(fn('om','TrySpawnOrder'),fn('ord','Setup'));
call(fn('om','TrySpawnFirstOrder'),fn('ord','Setup'));
call(fn('om','CheckIngredientsMatchOrder'),fn('om','CalculateTip'));
call(fn('om','CheckIngredientsMatchOrder'),fn('pan','RegroupPanelsLeft'));
call('file:'+P.om,fn('ord','SetOrderDelivered'));
call(fn('pan','HandleOrderSpawned'),fn('pan','GetRightmostXFromLastElement'));
call(fn('pan','HandleOrderSpawned'),fn('oui','Setup'));
call(fn('pan','HandleOrderSpawned'),fn('oui','SlideInSpawn'));
call(fn('pan','RegroupPanelsLeft'),fn('oui','SlideLeft'));
call(fn('sc','HandleScoreUpdate'),fn('sc','ScrollAndFadeText'));
fs.writeFileSync('.ua/intermediate/semantic-4.json',JSON.stringify({nodes,edges},null,1));
