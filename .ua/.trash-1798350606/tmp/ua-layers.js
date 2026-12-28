const fs=require("fs");
const g=require("../intermediate/assembled-graph.json");
const ns=n=>"module:csharp-namespace::Undercooked"+(n?"."+n:"");
const L=[
["assistente","Assistente de IA","Comportamento do assistente (facilitador, neutro, sabotador): perfis, seleção do personagem, pedidos de ajuda, execução de tarefas, diálogo e reações faciais."],
["cozinha","Mecânicas de Cozinha","Bancadas, utensílios, ingredientes e pedidos do jogo de culinária, incluindo o contrato de interação e de itens carregáveis."],
["fluxo","Fluxo de Fases e Controle","Managers que orquestram fases, tutorial, câmeras e sessão, além do controle e da entrada do participante."],
["coleta","Coleta de Dados Experimentais","Autorrelato emocional (EmojiGrid, SAM, bem/mal, PANAS) e persistência dos dados e logs da sessão em CSV."],
["ui","Interface (UI/HUD)","Menus, HUD de cronômetro, pedidos e pontuação, notificações e elementos de UI com UGUI."],
["apresentacao","Assets Visuais e Utilitários","Shader Graphs, lighting, AvatarMasks e pequenos scripts auxiliares de animação, câmera e depuração."],
["configuracao","Configuração e Build","Configurações do projeto Unity, pacotes, Input Actions, assembly definition, estrutura de namespaces e publicação do build WebGL."],
["documentacao","Documentação","README, notas de contexto técnico do experimento e licenças do projeto e das fontes."]];
const pick=n=>{const p=n.filePath||"",id=n.id,b=p.split("/").pop().replace(/\.cs$/,"");
if(id.startsWith("module:")){
 const m={[ns("Appliances")]:"cozinha",[ns("Managers")]:"fluxo",[ns("Player")]:"fluxo",[ns("Requests")]:"assistente",[ns("UI")]:"ui",[ns("Utils")]:"apresentacao",[ns("Model")]:"cozinha"};
 return m[id]||"configuracao";}
if(n.type==="document")return p.endsWith("ProjectVersion.txt")?"configuracao":"documentacao";
if(n.type!=="file"||/\.(vsconfig|inputactions|asmdef|sh)$/.test(p))return "configuracao";
if(/\.(shadergraph|lighting|mask)$/.test(p))return "apresentacao";
if(/^(AssistentModel|CharacterSelection|LoadCharacter|DialogueSystem|AssistantController|PersonalityType|Request|RequestType|ResponseType|FaceData|ChangeFace|FollowAssistent|PathForActions|RequestController)$/.test(b))return "assistente";
if(/^(EmojiGridHandler|SamHandler|BemMalHandler|PanasUI|DataExport|DatabaseToCsv|FileManager|LogToFile|RequestMade)$/.test(b))return "coleta";
if(p.includes("/Appliances/")||/^(IPickable|Ingredient|IngredientStatus|IngredientType|Interactable|Order|OrderManager)$/.test(b))return "cozinha";
if(p.includes("/Managers/")||/^(PlayerController|InputController|InteractableController|TutorialHandler)$/.test(b))return "fluxo";
if(p.includes("/UI/")||b==="LastScoreController")return "ui";
if(/^(DebugUndercooked|LookAndRotate|MoveDollyTarget|PlayAudioFromAnimationEvent)$/.test(b))return "apresentacao";
throw new Error("sem camada "+id);};
const files=g.nodes.filter(n=>!["function","class"].includes(n.type));
const out=L.map(([i,name,description])=>({id:"layer:"+i,name,description,nodeIds:files.filter(n=>pick(n)===i).map(n=>n.id)}));
const all=out.flatMap(l=>l.nodeIds);
if(all.length!==files.length||new Set(all).size!==files.length)throw new Error("mismatch");
fs.writeFileSync(__dirname+"/../intermediate/layers.json",JSON.stringify(out,null,2));
console.log(files.length,out.map(l=>l.name+"="+l.nodeIds.length).join(", "));
