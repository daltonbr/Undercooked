const nodes=[],edges=[];
const n=(id,summary,tags,complexity,languageNotes)=>nodes.push({id,summary,tags:tags.split(" "),complexity,...(languageNotes&&{languageNotes})});
const P={eg:"Assets/EmojiGridHandler.cs",ls:"Assets/LastScoreController.cs",de:"Assets/Scripts/DataExport.cs",db:"Assets/Scripts/DatabaseToCsv.cs",dbg:"Assets/Scripts/DebugUndercooked.cs",fm:"Assets/Scripts/FileManager.cs",lf:"Assets/Scripts/LogToFile.cs",lm:"Assets/Scripts/Managers/LevelManager.cs",pa:"Assets/Scripts/Managers/PanasUI.cs",bm:"Assets/Scripts/Player/BemMalHandler.cs",sm:"Assets/Scripts/Player/SamHandler.cs",tu:"Assets/Scripts/Player/TutorialHandler.cs",mp:"Assets/Scripts/UI/MenuPanelUI.cs"};
const file=(k,s,t,c,l)=>n("file:"+P[k],s,t,c,l);
const cls=(k,name,s,t,c,l)=>n("class:"+P[k]+":"+name,s,t,c,l);
const fn=(k,name,s,t,c)=>n("function:"+P[k]+":"+name,s,t,c||"simple");

file("eg","Controla o painel EmojiGrid: o participante arrasta o marcador para indicar seu estado emocional e a posição é repassada ao registro em CSV.","emoji-grid coleta-emocional ui unity","simple");
cls("eg","EmojiGridHandler","MonoBehaviour que acompanha o mouse dentro da área do EmojiGrid, move o marcador e guarda a última posição no DatabaseToCsv.","component emoji-grid input-handler","simple");
fn("eg","Update","A cada frame, enquanto o botão do mouse está pressionado dentro dos limites, move o marcador e salva a posição.","input-handler event-handler emoji-grid");

file("ls","Exibe as pontuações das fases anteriores e, ao fim das fases, um painel final com o placar das 10 fases.","ui pontuacao component unity","moderate");
cls("ls","LastScoreController","MonoBehaviour que lê os LevelData do LevelManager e preenche os textos de placar recente e final.","component pontuacao ui","moderate");
fn("ls","ShowLastScores","Mostra o score das duas últimas fases jogadas e aciona o placar final depois da fase 10.","pontuacao ui leitura-de-nivel");
fn("ls","GetTop10Scores","Monta em duas colunas a tabela com o score das fases 1 a 10 e abre o painel de encerramento.","pontuacao ui formatacao");

file("de","Define onde os arquivos da sessão são gravados e como chegam ao pesquisador: pasta local no Editor, persistentDataPath e download pelo navegador no WebGL.","exportacao webgl utility persistencia","simple","Usa compilação condicional e DllImport(\"__Internal\") para chamar uma função JavaScript do plugin WebGL.");
cls("de","DataExport","Classe estática que resolve a pasta de resultados e dispara o download de arquivos.","utility exportacao webgl","simple");
fn("de","ResultsFolder","Retorna e cria a pasta de resultados conforme a plataforma.","utility sistema-de-arquivos webgl");
fn("de","DownloadFile","Lê o arquivo e pede o download ao navegador no WebGL; fora dele, apenas registra em log.","exportacao webgl utility");

file("db","Armazenamento central dos dados do experimento: acumula pontuação, perfil do assistente, pedidos de ajuda, EmojiGrid, SAM e PANAS e grava tudo em CSV.","data-model persistencia csv experimento singleton","complex");
cls("db","DatabaseToCsv","ScriptableObject singleton que guarda o estado da sessão, assina a entrega de pedidos e escreve os CSVs de fases e de PANAS.","singleton persistencia csv experimento","complex","ScriptableObject como singleton preserva o estado entre cenas e recompilações no Play Mode.");
fn("db","GetInstance","Localiza ou cria a instância única e inicializa a assinatura de eventos.","singleton factory inicializacao");
fn("db","getAssistantModel","Serializa apelido, velocidade, probabilidade de dormir, jogos disponíveis e personalidade do assistente.","serialization assistente csv");
fn("db","writePanas","Grava uma linha com as perguntas e respostas PANAS da página atual e sincroniza o armazenamento.","panas csv persistencia");
fn("db","writeLines","Escreve os resultados da fase no CSV, com uma linha por pedido feito ao assistente (ou só o prefixo quando não houve pedidos).","csv serialization experimento","moderate");
fn("db","HandleOrderDelivered","Handler do evento de pedido entregue: incrementa o total de entregas e registra o perfil do assistente em log.","event-handler pedido logging");
fn("db","calculateY_EmojiGrid","Converte a coordenada vertical de tela do EmojiGrid para uma escala percentual.","emoji-grid normalizacao utility");

file("dbg","Utilitário de depuração que imprime qualquer objeto como JSON no console.","utility debug logging","simple");
cls("dbg","DebugUndercooked","Classe auxiliar com o método estático DumpToConsole para inspeção de objetos.","utility debug serialization","simple");

file("fm","Encapsula a escrita de um arquivo de texto da sessão, incluindo a sincronização com o IndexedDB no WebGL.","utility sistema-de-arquivos webgl persistencia","moderate","DllImport(\"__Internal\") liga o C# à função JavaScript JS_FileSystem_Sync; a chamada em FlushToStorage fica restrita ao build WebGL.");
cls("fm","FileManager","Cria o arquivo se necessário, acrescenta linhas, fornece um TextWriter e sincroniza o sistema de arquivos virtual.","utility sistema-de-arquivos persistencia","moderate");
fn("fm","writeLineInWeb","Variante de escrita com tratamento de exceção que cria o arquivo ou anexa o texto.","sistema-de-arquivos webgl tratamento-de-erro");

file("lf","Redireciona as mensagens do console do Unity para um arquivo de log da sessão.","logging persistencia component unity","simple");
cls("lf","LogToFile","MonoBehaviour persistente entre cenas que assina Application.logMessageReceived e grava cada mensagem.","logging event-handler component","simple");
fn("lf","Awake","Gera o timestamp, cria o arquivo de log na pasta de resultados e mantém o objeto entre cenas.","inicializacao logging persistencia");

file("lm","Gerencia a progressão do experimento: carrega os LevelData, controla o índice da fase atual e troca as cenas do fluxo.","service navegacao-de-cenas singleton progressao","moderate");
cls("lm","LevelManager","ScriptableObject singleton com os 12 níveis (treino, 10 fases e treino final), avanço de fase e carregamento das cenas.","singleton navegacao-de-cenas progressao","moderate");
fn("lm","StartLevels","Carrega os LevelData de Resources e monta o vetor ordenado de fases.","inicializacao dados-de-nivel factory");
fn("lm","GetInstance","Retorna a instância única, criando e inicializando os níveis quando preciso.","singleton factory inicializacao");
fn("lm","LoadGameScene","Limpa os dados da fase no DatabaseToCsv, registra o índice atual e carrega a cena de jogo ou de treino.","navegacao-de-cenas progressao experimento");
fn("lm","goToNextLevel","Avança o índice e o nível atual, sinalizando o fim do jogo após a fase 10.","progressao dados-de-nivel navegacao");

file("pa","Interface do questionário PANAS: lê as respostas marcadas em cada página, grava no CSV e encerra a sessão na última.","panas questionario ui experimento","moderate");
cls("pa","CurrentAnswer","Estrutura simples com o texto da pergunta PANAS e o índice da resposta escolhida.","data-model panas type-definition","simple");
cls("pa","PanasUI","MonoBehaviour que pagina o PANAS e, no painel final, grava o rodapé, oferece o download dos CSVs e volta ao menu.","component panas questionario","moderate");
fn("pa","GetQuestion","Extrai da hierarquia de UI o enunciado e o Toggle marcado de um grupo de pergunta.","panas ui parsing");
fn("pa","NextPage","Salva a página atual e avança; na última, finaliza os arquivos, dispara o download e carrega o menu.","panas navegacao persistencia","moderate");

file("bm","Painel com dois sliders (bem e mal) para o autorrelato do participante, que repassa os valores ao MenuPanelUI para fechar o painel.","autorrelato ui coleta-emocional component","simple");
cls("bm","BemMalHandler","MonoBehaviour que lê os sliders bom e mal; os valores são apenas registrados em log, pois o MenuPanelUI não os persiste.","component autorrelato ui","simple");

file("sm","Painel SAM (Self-Assessment Manikin): captura valência e ativação pelo mouse, converte para a escala de 1 a 9 e envia ao registro.","sam coleta-emocional ui experimento","moderate");
cls("sm","SamHandler","MonoBehaviour que move os marcadores de valência e ativação e envia os valores ao DatabaseToCsv.","component sam input-handler","moderate");
fn("sm","calculateX_Sam","Converte a posição horizontal do clique em um valor inteiro limitado entre 1 e 9.","normalizacao sam utility");
fn("sm","Update","Detecta o arraste nas áreas de ativação e valência, posiciona os marcadores e atualiza os valores.","input-handler sam event-handler");

file("tu","Controla o tutorial escrito em páginas, navegável por teclado, e leva à seleção de assistente ao final.","tutorial ui input-handler navegacao","moderate");
cls("tu","TutorialHandler","MonoBehaviour que usa o Input System para avançar e voltar páginas com som de clique.","component tutorial input-handler","moderate");
fn("tu","HandleEnterTutorial","Avança a página ao pressionar Enter ou Espaço.","event-handler input-handler tutorial");
fn("tu","HandleMoveTutorial","Navega entre páginas pelas teclas A e D.","event-handler input-handler tutorial");
fn("tu","NextPage","Exibe a próxima página ou segue para a seleção de assistente na última.","tutorial navegacao ui");
fn("tu","PreviousPage","Volta uma página, sem passar da primeira.","tutorial navegacao ui");

file("mp","Hub da interface de menus: pausa, fim de fase com estrelas, TCLE, sequência de coleta emocional (EmojiGrid, SAM, bem/mal) e transições entre cenas.","ui menu navegacao component experimento","complex");
cls("mp","MenuPanelUI","Singleton de UI com handlers estáticos ligados aos botões que orquestram painéis, gravação dos dados e mudança de fase.","singleton component event-handler menu","complex","Os handlers estáticos acessam os campos serializados por meio de Instance, herdada de Singleton<MenuPanelUI>.");
fn("mp","Awake","Obtém os CanvasGroup dos menus e, no Editor, valida as referências da UI.","inicializacao validation ui","moderate");
fn("mp","SendEmojigridToDatabase","Fecha os painéis de humor, grava a fase no CSV e segue para o próximo nível ou para a tela de estrelas.","persistencia event-handler experimento","moderate");
fn("mp","NextLevel","Decide entre abrir o tutorial de treino ou a seleção de assistente.","navegacao progressao event-handler");
fn("mp","OpenPause","Congela o tempo e exibe o menu de pausa com animação.","pausa ui event-handler");
fn("mp","PauseUnpause","Alterna entre pausar e retomar o jogo.","pausa ui event-handler");
fn("mp","GameOverMenu","Abre ou fecha o menu de fim de fase, controlando o tempo de jogo e as estrelas.","ui menu event-handler","moderate");
fn("mp","UpdateStars","Exibe as metas e a pontuação e anima de zero a três estrelas conforme o score.","pontuacao animacao ui","moderate");

// methods emitted above get class containment
for(const x of nodes){const m=x.id.match(/^function:([^:]+):/);if(!m)continue;}
const F=(k,f)=>"function:"+P[k]+":"+f, C=(k,c)=>"class:"+P[k]+":"+c, X=k=>"file:"+P[k];
const call=(a,b)=>edges.push({source:a,target:b,type:"calls",direction:"forward",weight:0.8});
call(F("eg","Update"),X("db"));
call(F("ls","ShowLastScores"),F("lm","GetInstance"));
call(F("ls","GetTop10Scores"),F("lm","GetInstance"));
call(X("db"),F("de","ResultsFolder"));
call(X("db"),F("de","DownloadFile"));
call(X("db"),C("fm","FileManager"));
call(F("lf","Awake"),F("de","ResultsFolder"));
call(F("lf","Awake"),C("fm","FileManager"));
call(F("lm","StartLevels"),C("dbg","DebugUndercooked"));
call(F("lm","LoadGameScene"),F("db","GetInstance"));
call(F("pa","NextPage"),F("db","writePanas"));
call(F("pa","NextPage"),F("db","GetInstance"));
call(F("pa","NextPage"),F("lm","GetInstance"));
call(X("bm"),X("mp"));
call(X("sm"),F("mp","SendEmojigridToDatabase"));
call(X("sm"),F("db","GetInstance"));
call(X("tu"),F("lm","GetInstance"));
call(F("mp","SendEmojigridToDatabase"),F("db","GetInstance"));
call(X("mp"),F("lm","GetInstance"));
const dep=(a,b)=>edges.push({source:X(a),target:"file:"+b,type:"depends_on",direction:"forward",weight:0.6});
dep("db","Assets/Scripts/Managers/OrderManager.cs");
dep("db","Assets/Scripts/AssistentModel.cs");
require("fs").writeFileSync(".ua/intermediate/semantic-3.json",JSON.stringify({nodes,edges},null,1));
