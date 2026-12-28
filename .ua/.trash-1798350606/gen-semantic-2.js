const fs=require("fs");
const s=require("./structure-2.json");
const A="Assets/Scripts/Appliances/",M="Assets/Scripts/Model/";
const nodes=[],edges=[];
const p=n=>(["IPickable","Ingredient","IngredientStatus","IngredientType","Interactable"].includes(n)?M:A)+n+".cs";
const cx=(n)=>n>200?"complex":n>50?"moderate":"simple";
const F=(n)=>"file:"+p(n), C=(n)=>"class:"+p(n)+":"+n, Fn=(n,m)=>"function:"+p(n)+":"+m;
function file(n,summary,tags,cls,clsSummary,clsTags,note){
  const r=s.results.find(f=>f.path===p(n));const c=cx(r.nonEmptyLines);
  nodes.push({id:F(n),summary,tags,complexity:c,...(note&&{languageNotes:note})});
  nodes.push({id:C(n),summary:clsSummary,tags:clsTags,complexity:c});
  edges.push({source:F(n),target:C(n),type:"exports",direction:"forward",weight:0.8});
}
function fn(n,m,summary,tags,c="simple"){nodes.push({id:Fn(n,m),summary,tags,complexity:c});}

file("ChoppingBoard","Tábua de corte onde o ingrediente cru é processado por uma coroutine com barra de progresso, que pode ser pausada e retomada; o item fica travado até terminar.",["appliance","processamento-ingrediente","coroutine","gameplay"],"ChoppingBoard","Interactable que corta ingredientes e emite os eventos estáticos OnChoppingStart e OnChoppingStop para quem está cortando.",["appliance","event-handler","coroutine"],"Eventos estáticos com delegate notificam o início e o fim do corte sem acoplar a tábua aos ouvintes.");
fn("ChoppingBoard","Awake","Valida o slider, chama a inicialização da classe base e esconde a barra de progresso.",["inicialização","validation","ui"]);
const ir=s.results.find(f=>f.path===p("ChoppingBoard")).functions.filter(f=>f.name==="Interact").pop();
nodes.push({id:Fn("ChoppingBoard","Interact"),type:"function",name:"Interact",filePath:p("ChoppingBoard"),lineRange:[ir.startLine,ir.endLine],summary:"Inicia ou retoma o corte de um ingrediente cru colocado na tábua; há duas sobrecargas com a mesma lógica (com e sem PlayerController).",tags:["gameplay","interação","processamento-ingrediente"],complexity:"simple"});
edges.push({source:C("ChoppingBoard"),target:Fn("ChoppingBoard","Interact"),type:"contains",direction:"forward",weight:1});
fn("ChoppingBoard","Chop","Coroutine que avança o tempo de corte, atualiza o slider e marca o ingrediente como processado ao final.",["coroutine","processamento-ingrediente","ui"]);
fn("ChoppingBoard","TryToPickUpFromSlot","Entrega o ingrediente apenas se não houver corte em andamento e volta a exibir a faca.",["gameplay","interação","slot"]);
fn("ChoppingBoard","TryDropIfNotOccupied","Posiciona o ingrediente no slot livre, captura o tempo de processamento e oculta a faca.",["slot","gameplay","processamento-ingrediente"]);

file("CookingPot","Panela que aceita até dois ingredientes processados do seu tipo base, cozinha no fogão e serve a sopa em um prato; o ciclo de queima está implementado, mas sua ativação está comentada.",["appliance","cozimento","ui","gameplay","coroutine"],"CookingPot","Interactable e IPickable que controla ingredientes, temporizadores, líquido, ícones, efeitos sonoros e visuais da panela, atualizando flags do TutorialManager.",["appliance","cozimento","coroutine","estado"],"Coroutines controlam cozimento e queima; a queima (Burn) não é iniciada porque as chamadas StartCoroutine(Burn()) estão comentadas.");
fn("CookingPot","Awake","Obtém os componentes físicos e o CanvasGroup e executa a configuração inicial.",["inicialização","validation","componentes"]);
fn("CookingPot","TryToDropIntoSlot","Decide o que aceitar: ingrediente processado do tipo base, sopa devolvida de um prato ou prato limpo para receber a sopa pronta.",["gameplay","validation","cozimento"],"moderate");
fn("CookingPot","TryToPickUpFromSlot","Transfere a sopa pronta, não queimada e de um só tipo, para o prato limpo e vazio que o jogador segura.",["gameplay","validation","sopa"]);
fn("CookingPot","TryAddIngredients","Recoloca na panela vazia uma sopa válida vinda de um prato, já marcada como cozida.",["sopa","estado","validation"]);
fn("CookingPot","EmptyPan","Interrompe coroutines, limpa ingredientes e zera temporizadores, UI e efeitos da panela.",["reset","estado","coroutine"]);
fn("CookingPot","DroppedIntoHob","Marca a panela como sobre o fogão e inicia ou retoma o cozimento, se houver ingredientes.",["fogão","cozimento","event-handler"]);
fn("CookingPot","TryStopBurn","Para a coroutine de queima e desliga os alertas visuais.",["queima","coroutine","ui"]);
fn("CookingPot","RemovedFromHob","Pausa o cozimento ou a queima quando a panela sai do fogão.",["fogão","estado","event-handler"]);
fn("CookingPot","Cook","Coroutine que avança o cozimento e dispara o sucesso quando a panela tem dois ingredientes.",["coroutine","cozimento","ui"]);
fn("CookingPot","Burn","Coroutine em etapas com check verde, fumaça, alertas pulsantes com beep e escurecimento do líquido até queimar; atualmente não é chamada.",["coroutine","queima","efeitos","código-inativo"],"moderate");
fn("CookingPot","PulseAndBeep","Pulsa o ícone de alerta com som de beep usando LeanTransition.",["animação","áudio","ui"]);
fn("CookingPot","TriggerSuccessfulCook","Marca a refeição como pronta para o tutorial e toca o som de conclusão.",["tutorial","cozimento","áudio"]);
fn("CookingPot","TryDrop","Adiciona o ingrediente respeitando o limite, soma o tempo de cozimento, atualiza o líquido e (re)inicia o cozimento.",["cozimento","validation","estado"]);
fn("CookingPot","UpdateIngredientsUI","Atualiza os ícones de ingredientes, o espaço vazio ou o ícone de queimado.",["ui","estado","ícones"]);

file("Countertop","Bancada genérica que guarda um item e repassa novos drops ao item já apoiado (panela, ingrediente ou prato).",["appliance","slot","gameplay"],"Countertop","Interactable de apoio simples, com flag isMiddle que distingue a bancada central.",["appliance","slot","interação"],"Usa switch expression com type patterns para delegar o drop ao item presente.");
fn("Countertop","TryToDropIntoSlot","Apoia o item na bancada livre ou delega o drop ao item que já está nela.",["delegação","pattern-matching","slot"]);
fn("Countertop","TryToPickUpFromSlot","Remove o item da bancada e desliga o highlight.",["slot","interação","gameplay"]);

file("DeliverCountertop","Balcão de entrega que recebe pratos, notifica os assinantes por eventos estáticos e toca o feedback positivo.",["appliance","entrega","event-handler","feedback"],"DeliverCountertop","Interactable que publica OnPlateDropped e OnPlateMissing e move o prato entregue para fora da cena.",["appliance","entrega","eventos"]);
fn("DeliverCountertop","TryToDropIntoSlot","Aceita um prato, dispara OnPlateDropped e o feedback; um ingrediente solto dispara OnPlateMissing.",["entrega","eventos","validation"]);

file("DishTray","Bandeja que acumula pratos sujos devolvidos e os entrega de uma vez, como uma pilha, ao jogador de mãos vazias.",["appliance","pratos-sujos","gameplay"],"DishTray","Interactable que empilha pratos via hierarquia de transforms e devolve a pilha pelo prato da base.",["appliance","pilha","slot"]);
file("Extinguisher","Extintor que pode ser pego e largado; a ação de apagar fogo ainda não foi implementada.",["appliance","pickable","não-implementado"],"Extinguisher","Interactable e IPickable cujo Interact apenas registra que a função não existe.",["appliance","pickable","física"]);
fn("Extinguisher","Awake","Obtém Rigidbody e Collider e aplica a configuração física inicial.",["inicialização","componentes","física"]);

file("Hob","Fogão que recebe a panela e inicia ou interrompe o cozimento ao colocá-la ou retirá-la.",["appliance","fogão","cozimento"],"Hob","Interactable que só aceita CookingPot e repassa ingredientes à panela apoiada.",["appliance","fogão","delegação"]);
fn("Hob","TryToDropIntoSlot","Apoia uma panela no fogão livre ou repassa o item à panela presente.",["delegação","slot","validation"]);
fn("Hob","TryToPickUpFromSlot","Retira a panela, parando o cozimento e o highlight.",["fogão","slot","interação"]);
fn("Hob","TryDropIfNotOccupied","Posiciona o item no slot e notifica a panela de que está no fogo.",["slot","fogão","cozimento"]);

file("IngredientCrate","Caixa de ingredientes que instancia um novo ingrediente a partir do prefab quando está vazia e também serve de apoio.",["appliance","spawn","ingrediente"],"IngredientCrate","Interactable fonte de ingredientes, com animação de abertura.",["appliance","factory","animação"]);
fn("IngredientCrate","Awake","Obtém o Animator e valida o prefab de ingrediente.",["inicialização","validation","animação"]);
fn("IngredientCrate","TryToPickUpFromSlot","Devolve o item apoiado ou instancia um ingrediente novo disparando a animação.",["spawn","factory","interação"]);

file("Plate","Prato carregável que guarda ingredientes, mostra sopa e ícones, alterna entre limpo e sujo e troca conteúdo com panelas e outros pratos.",["appliance","prato","sopa","pickable","ui"],"Plate","Interactable e IPickable que define a regra de sopa válida (dois ingredientes iguais de cebola, tomate ou cogumelo).",["prato","estado","validation"],"O comentário XML de CheckSoupIngredients fala em três ingredientes, mas o código exige exatamente dois.");
fn("Plate","Awake","Obtém os componentes, valida referências serializadas e configura o prato.",["inicialização","validation","componentes"]);
fn("Plate","Setup","Ajusta física, material da sopa e aparência limpa ou suja.",["inicialização","material","estado"]);
fn("Plate","AddIngredients","Coloca ingredientes no prato vazio, atualiza ícones e exibe a sopa se a combinação for válida.",["sopa","estado","ui"]);
fn("Plate","UpdateIconsUI","Sincroniza os ícones do prato com os ingredientes presentes.",["ui","ícones","estado"]);
fn("Plate","CheckSoupIngredients","Verifica se há exatamente dois ingredientes iguais de tipo permitido para formar sopa.",["validation","sopa","regra-de-jogo"]);
fn("Plate","TryToDropIntoSlot","Recebe a sopa de uma panela pronta ou o conteúdo de outro prato.",["gameplay","transferência","sopa"]);
fn("Plate","TryToPickUpFromSlot","Transfere os ingredientes deste prato para o prato vazio que o jogador segura.",["gameplay","transferência","prato"]);

file("Sink","Pia que recebe pilhas de pratos sujos, lava um por vez enquanto o jogador interage e monta a pilha de pratos limpos.",["appliance","lavagem","coroutine","gameplay"],"Sink","Interactable com pilhas de pratos sujos e limpos e eventos estáticos OnCleanStart e OnCleanStop; a lavagem pausada pode ser retomada.",["appliance","pilha","event-handler"]);
fn("Sink","Awake","Inicializa a base e valida slots, pilhas e slider.",["inicialização","validation","ui"]);
fn("Sink","AddPileDirtyPlatesRecursively","Desmonta recursivamente a pilha carregada e distribui os pratos nos slots sujos, sobrepondo os excedentes no terceiro.",["recursão","pilha","pratos-sujos"]);
fn("Sink","Interact","Inicia ou retoma a lavagem quando há pratos sujos.",["interação","lavagem","coroutine"]);
fn("Sink","Clean","Coroutine que lava o prato do topo, move para a pilha limpa e encadeia o próximo.",["coroutine","lavagem","ui"]);

file("Trash","Lixeira que destrói ingredientes com animação e esvazia panelas e pratos sem descartá-los.",["appliance","descarte","animação"],"Trash","Interactable de descarte que nunca permite retirar itens.",["appliance","descarte","coroutine"]);
fn("Trash","TryToDropIntoSlot","Esvazia panela ou prato, ou inicia a destruição animada de um ingrediente.",["descarte","pattern-matching","gameplay"]);
fn("Trash","AnimateAndDestroy","Coroutine que gira e encolhe o item antes de destruí-lo.",["coroutine","animação","descarte"]);

file("IPickable","Contrato dos objetos que o jogador pode pegar e largar no chão ou em um Interactable.",["type-definition","interface","interação"],"IPickable","Interface com gameObject, Pick e Drop.",["type-definition","interface","pickable"]);
file("Ingredient","Ingrediente carregável cujos tipo, cor, tempos, ícone e meshes vêm de IngredientData, com estados cru, processado e cozido.",["data-model","ingrediente","pickable","gameplay"],"Ingredient","Interactable e IPickable que gerencia o estado do ingrediente, sua aparência e física.",["ingrediente","estado","física"]);
fn("Ingredient","Awake","Obtém os componentes de malha e física e executa a configuração.",["inicialização","componentes","física"]);
fn("Ingredient","Setup","Define estado inicial, mesh e material a partir do IngredientData, processando-o se configurado.",["inicialização","estado","material"]);
file("IngredientStatus","Enum dos estágios de preparo do ingrediente: Raw, Processed e Cooked.",["type-definition","enum","estado"],"IngredientStatus","Estados de preparo usados pela tábua e pela panela.",["enum","estado","type-definition"]);
file("IngredientType","Enum dos tipos de ingrediente do jogo, como cebola, tomate, cogumelo, carne, alface e pão.",["type-definition","enum","ingrediente"],"IngredientType","Catálogo de tipos de ingrediente usado nas regras de sopa e pedidos.",["enum","ingrediente","type-definition"]);
file("Interactable","Classe base abstrata de tudo que pode ser destacado e receber ou fornecer itens: gerencia slot, item atual e highlight.",["type-definition","classe-base","interação","highlight"],"Interactable","Define o contrato TryToDropIntoSlot e TryToPickUpFromSlot e o comportamento comum de interação das bancadas e itens.",["classe-base","interação","slot"],"Usa MaterialPropertyBlock para destacar malhas sem instanciar materiais.");
fn("Interactable","CacheMeshRenderersRecursivelyIgnoringSlot","Coleta recursivamente os MeshRenderers do objeto, ignorando o filho Slot.",["recursão","highlight","cache"]);
fn("Interactable","ChangePropertyBlock","Aplica o parâmetro de highlight do shader a todas as malhas em cache.",["shader","highlight","material"]);

const e=(source,target,type,weight)=>edges.push({source,target,type,direction:"forward",weight});
for(const n of ["ChoppingBoard","CookingPot","Countertop","DeliverCountertop","DishTray","Extinguisher","Hob","IngredientCrate","Plate","Sink","Trash","Ingredient"])e(C(n),C("Interactable"),"inherits",0.9);
for(const n of ["CookingPot","Extinguisher","Plate","Ingredient"])e(C(n),C("IPickable"),"implements",0.9);
const call=(a,b,c,d)=>e(Fn(a,b),Fn(c,d),"calls",0.8);
call("ChoppingBoard","Chop","Ingredient","Setup");edges.pop();
e(Fn("ChoppingBoard","Chop"),F("Ingredient"),"calls",0.8);
call("CookingPot","TryToDropIntoSlot","Plate","CheckSoupIngredients");
call("CookingPot","TryToDropIntoSlot","Plate","AddIngredients");
call("CookingPot","TryToDropIntoSlot","CookingPot","TryDrop");
call("CookingPot","TryToDropIntoSlot","CookingPot","EmptyPan");
call("CookingPot","TryToDropIntoSlot","CookingPot","TryAddIngredients");
call("CookingPot","TryToPickUpFromSlot","Plate","AddIngredients");
call("CookingPot","TryAddIngredients","Plate","CheckSoupIngredients");
call("CookingPot","DroppedIntoHob","CookingPot","Cook");
call("CookingPot","RemovedFromHob","CookingPot","TryStopBurn");
call("CookingPot","Cook","CookingPot","TriggerSuccessfulCook");
call("CookingPot","Burn","CookingPot","PulseAndBeep");
call("Countertop","TryToDropIntoSlot","CookingPot","TryToDropIntoSlot");
call("Countertop","TryToDropIntoSlot","Plate","TryToDropIntoSlot");
call("Hob","TryToDropIntoSlot","CookingPot","TryToDropIntoSlot");
call("Hob","TryToDropIntoSlot","Hob","TryDropIfNotOccupied");
call("Hob","TryDropIfNotOccupied","CookingPot","DroppedIntoHob");
call("Hob","TryToPickUpFromSlot","CookingPot","RemovedFromHob");
call("Plate","TryToDropIntoSlot","CookingPot","EmptyPan");
call("Plate","TryToDropIntoSlot","Plate","CheckSoupIngredients");
call("Plate","TryToDropIntoSlot","Plate","AddIngredients");
call("Plate","TryToPickUpFromSlot","Plate","AddIngredients");
call("Trash","TryToDropIntoSlot","CookingPot","EmptyPan");
call("Trash","TryToDropIntoSlot","Trash","AnimateAndDestroy");
e(F("Interactable"),"file:Assets/Scripts/Player/PlayerController.cs","depends_on",0.6);
fs.writeFileSync(__dirname+"/semantic-2.json",JSON.stringify({nodes,edges}));
console.log(nodes.length,edges.length);
