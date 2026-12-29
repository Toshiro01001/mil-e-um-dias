/* Conteúdo do plano, trazido do Forja sem mudar nada: programas, receitas, compras e estudos.
   Para mudar um treino ou uma receita, é só editar este arquivo. */
// Módulos da Biblioteca de Exercícios do curso (área de membros). O site só guarda o endereço, nunca o vídeo.
var CURSO = "https://members.icarolermen.com.br/area/conteudo/modulo/";
var VIDEO = { peito: "1003984", costas: "1003947", ombros: "1003834", braco: "1003836", pernas: "1003980", abdomen: "1002607", mobilidade: "1003989" };
var GRUPO = { peito: "Peitoral", costas: "Costas", ombros: "Ombros", braco: "Braço", pernas: "Inferiores", abdomen: "Abdômen", mobilidade: "Mobilidade" };

// e(nome, séries, repetições, descanso em segundos, grupo do vídeo, observação)
function e(nome, series, reps, descanso, grupo, obs) { return { nome: nome, series: series, reps: reps, descanso: descanso, grupo: grupo, obs: obs || "" }; }
// p(...) é igual a e(...), mas marca o exercício como PRINCIPAL: o levantamento pesado que mede a força do programa
function p(nome, series, reps, descanso, grupo, obs) { var x = e(nome, series, reps, descanso, grupo, obs); x.principal = true; return x; }

var DIAS = [
  { id: "seg", js: 1, curto: "Seg", nome: "Segunda: superiores", foco: "Superiores", ex: [
    e("Rotação externa na polia ou elástico", 2, "15", 30, "ombros", "Aquecimento. Carga leve, sem chegar perto da fadiga."),
    e("Supino reto com halteres", 3, "6 a 10", 150, "peito", "Halteres poupam mais o ombro que a barra."),
    e("Remada baixa na polia", 3, "8 a 10", 120, "costas"),
    e("Desenvolvimento com halteres, pegada neutra", 3, "8 a 12", 120, "ombros", "Se doer o ombro, troque pela máquina."),
    e("Puxada frente, pegada neutra", 3, "8 a 12", 120, "costas"),
    e("Elevação lateral com halteres", 3, "12 a 15", 60, "ombros"),
    e("Tríceps corda", 3, "10 a 15", 60, "braco"),
    e("Rosca direta", 3, "10 a 15", 60, "braco")
  ] },
  { id: "ter", js: 2, curto: "Ter", nome: "Terça: inferiores, quadríceps", foco: "Inferiores", ex: [
    e("Agachamento livre ou hack", 3, "6 a 10", 180, "pernas", "Faça 2 séries leves de aquecimento antes."),
    e("Leg press", 3, "10 a 12", 120, "pernas"),
    e("Cadeira extensora", 3, "12 a 15", 60, "pernas"),
    e("Mesa flexora", 3, "10 a 12", 90, "pernas"),
    e("Panturrilha em pé", 3, "10 a 15", 60, "pernas"),
    e("Prancha", 3, "30 a 45 s", 60, "abdomen")
  ] },
  { id: "qua", js: 3, curto: "Qua", nome: "Quarta: descanso", foco: "Descanso", descanso: true, ex: [
    e("Caminhada", 1, "30 min", 0, "mobilidade", "Ritmo que permita conversar.")
  ] },
  { id: "qui", js: 4, curto: "Qui", nome: "Quinta: empurrar", foco: "Empurrar", ex: [
    e("Rotação externa na polia ou elástico", 2, "15", 30, "ombros", "Aquecimento."),
    e("Supino inclinado com halteres", 3, "8 a 12", 150, "peito"),
    e("Peck deck (crucifixo na máquina)", 3, "12 a 15", 90, "peito"),
    e("Elevação lateral na polia", 3, "12 a 15", 60, "ombros"),
    e("Desenvolvimento na máquina", 3, "10 a 12", 120, "ombros", "Pegada neutra se a máquina permitir."),
    e("Tríceps francês com halter", 3, "10 a 12", 90, "braco"),
    e("Tríceps corda", 3, "12 a 15", 60, "braco")
  ] },
  { id: "sex", js: 5, curto: "Sex", nome: "Sexta: puxar", foco: "Puxar", ex: [
    e("Puxada frente ou barra fixa assistida", 3, "6 a 10", 150, "costas"),
    e("Remada apoiada (cavalinho ou máquina)", 3, "8 a 12", 120, "costas"),
    e("Pulldown com braços estendidos", 3, "12 a 15", 60, "costas"),
    e("Face pull", 3, "12 a 15", 60, "ombros", "Fortalece a parte de trás do ombro."),
    e("Crucifixo inverso", 3, "12 a 15", 60, "ombros"),
    e("Rosca inclinada com halteres", 3, "10 a 12", 90, "braco"),
    e("Rosca martelo", 3, "10 a 12", 60, "braco")
  ] },
  { id: "sab", js: 6, curto: "Sáb", nome: "Sábado: inferiores, posterior e glúteo", foco: "Posterior", ex: [
    e("Levantamento terra romeno", 3, "8 a 10", 180, "pernas", "Coluna reta. Desça até sentir alongar atrás da coxa."),
    e("Agachamento búlgaro", 3, "8 a 12 por perna", 120, "pernas"),
    e("Cadeira flexora", 3, "10 a 15", 90, "pernas"),
    e("Elevação pélvica", 3, "8 a 12", 120, "pernas"),
    e("Panturrilha sentado", 3, "12 a 15", 60, "pernas"),
    e("Abdominal na polia", 3, "10 a 15", 60, "abdomen")
  ] },
  { id: "dom", js: 0, curto: "Dom", nome: "Domingo: descanso", foco: "Descanso", descanso: true, ex: [
    e("Caminhada (opcional)", 1, "30 min", 0, "mobilidade")
  ] }
];

// i(quantidade, unidade, nome). Unidade "" = contagem. A quantidade muda com o número de porções.
function i(q, u, n) { return { q: q, u: u, n: n }; }

var RECEITAS = [
  { id: "frango", refeicao: "Almoço", nome: "Frango grelhado da semana", porcoes: 7, porcao: "150 g de frango pronto", tempo: "25 min, mais 30 min de tempero",
    macros: { kcal: 248, p: 46, c: 0, g: 5 },
    ing: [i(1400, "g", "peito de frango em filés"), i(4, "", "dentes de alho amassados"), i(2, "", "limões (só o suco)"), i(2, "colher de chá", "páprica defumada"), i(1, "colher de chá", "cominho em pó"), i(2, "colher de chá", "sal"), i(1, "colher de sopa", "azeite"), i(0, "", "pimenta-do-reino a gosto")],
    passos: [
      "Abra cada filé ao meio, como um livro, para ficar com cerca de 1,5 cm de altura. Filé fino cozinha por igual e não resseca.",
      "Misture o alho, o suco de limão, a páprica, o cominho, o sal, a pimenta e o azeite. Cubra o frango e deixe na geladeira por 30 minutos (pode ficar até 12 horas).",
      "Aqueça uma frigideira grande ou grelha em fogo médio-alto por 3 minutos, sem óleo.",
      "Grelhe os filés por 4 a 5 minutos de cada lado, sem mexer, até dourar. Está pronto quando o centro fica branco e o caldo sai claro (74 °C, se tiver termômetro).",
      "Deixe descansar 5 minutos e corte em tiras.",
      "Pese 150 g por pote. Guarde 4 potes na geladeira e congele os outros 3."
    ],
    guarda: "Geladeira: até 4 dias. Congelador: até 3 meses. Descongele na geladeira de um dia para o outro.",
    nota: "Na hora de servir, junte salada e legumes à vontade com 1 colher de sopa de azeite (120 kcal, já contadas no total do dia)." },

  { id: "arroz-feijao", refeicao: "Almoço", nome: "Arroz e feijão da semana", porcoes: 7, porcao: "200 g de arroz e 100 g de feijão, cozidos", tempo: "50 min, mais o molho do feijão",
    macros: { kcal: 336, p: 10, c: 70, g: 2 },
    ing: [i(500, "g", "arroz branco cru (2 xícaras e meia)"), i(1000, "ml", "água para o arroz"), i(250, "g", "feijão carioca cru (1 xícara e um quarto)"), i(1200, "ml", "água para o feijão"), i(4, "", "dentes de alho picados"), i(0.5, "", "cebola picada"), i(2, "", "folhas de louro"), i(2, "colher de chá", "sal (1 para cada panela)"), i(1, "colher de chá", "azeite")],
    passos: [
      "Na véspera, cubra o feijão com água e deixe de molho por 8 a 12 horas. Escorra e descarte essa água.",
      "Ponha o feijão na panela de pressão com 1,2 litro de água e o louro. Depois que pegar pressão, conte 25 minutos em fogo baixo. Espere a pressão sair sozinha.",
      "Numa frigideira, doure metade do alho e a cebola no azeite por 2 minutos. Junte ao feijão com 1 colher de chá de sal e ferva destampado por 10 minutos, até o caldo engrossar.",
      "Para o arroz: doure o resto do alho por 30 segundos numa panela, junte o arroz e mexa por 1 minuto.",
      "Acrescente 1 litro de água fervente e 1 colher de chá de sal. Tampe deixando uma fresta e cozinhe em fogo baixo por 15 minutos, até a água secar.",
      "Desligue, tampe de vez e deixe 5 minutos. Solte com um garfo.",
      "Pese 200 g de arroz e 100 g de feijão por pote."
    ],
    guarda: "Geladeira: até 4 dias. Arroz e feijão congelam bem por até 3 meses, em potes separados." },

  { id: "patinho", refeicao: "Jantar", nome: "Patinho moído com legumes", porcoes: 7, porcao: "150 g de carne pronta, mais os legumes", tempo: "40 min",
    macros: { kcal: 368, p: 54, c: 0, g: 16 },
    ing: [i(1400, "g", "patinho moído"), i(2, "", "cebolas médias picadas"), i(4, "", "dentes de alho picados"), i(3, "", "tomates maduros picados"), i(2, "", "cenouras raladas"), i(2, "", "abobrinhas em cubos"), i(2, "colher de sopa", "extrato de tomate"), i(2, "colher de sopa", "azeite"), i(2, "colher de chá", "sal"), i(2, "colher de chá", "páprica doce"), i(0, "", "cheiro-verde picado a gosto")],
    passos: [
      "Aqueça uma panela larga em fogo alto com metade do azeite.",
      "Doure a carne em duas levas, para não juntar água. Espalhe, deixe 2 minutos sem mexer e só então solte com a colher. Cada leva leva de 6 a 8 minutos. Reserve.",
      "Na mesma panela, com o resto do azeite, refogue a cebola por 3 minutos e o alho por 30 segundos.",
      "Junte o tomate e o extrato e cozinhe por 5 minutos, até desmanchar.",
      "Volte a carne e acrescente a cenoura, a abobrinha, o sal e a páprica. Tampe e cozinhe em fogo baixo por 10 minutos.",
      "Desligue, misture o cheiro-verde e divida tudo igualmente em 7 potes."
    ],
    guarda: "Geladeira: até 4 dias. Congelador: até 3 meses.",
    nota: "Os legumes somam cerca de 40 kcal por porção e não entram na conta de macros." },

  { id: "batata", refeicao: "Jantar", nome: "Batata-doce cozida", porcoes: 7, porcao: "300 g", tempo: "30 min",
    macros: { kcal: 231, p: 2, c: 54, g: 0 },
    ing: [i(2100, "g", "batata-doce"), i(1, "colher de chá", "sal"), i(0, "", "água até cobrir")],
    passos: [
      "Lave bem as batatas com uma escova e corte em rodelas de 3 cm, com a casca.",
      "Ponha numa panela, cubra com água fria e junte o sal.",
      "Depois que ferver, cozinhe por 20 a 25 minutos, até o garfo entrar sem esforço.",
      "Escorra, deixe esfriar e pese 300 g por pote."
    ],
    guarda: "Geladeira: até 4 dias. Também pode ser assada: 200 °C por 40 minutos." },

  { id: "cafe", refeicao: "Café da manhã", nome: "Ovos mexidos, pão e banana", porcoes: 1, porcao: "1 prato", tempo: "10 min",
    macros: { kcal: 545, p: 31, c: 62, g: 20 },
    ing: [i(3, "", "ovos"), i(2, "", "fatias de pão integral"), i(1, "", "banana"), i(200, "ml", "leite zero lactose semidesnatado"), i(0, "", "sal a gosto")],
    passos: [
      "Bata os ovos com uma pitada de sal.",
      "Aqueça uma frigideira antiaderente em fogo baixo, sem óleo.",
      "Despeje os ovos e mexa devagar com a espátula por 2 a 3 minutos. Tire do fogo ainda cremosos: eles terminam de cozinhar no prato.",
      "Sirva com o pão, a banana e o copo de leite."
    ],
    guarda: "Faça na hora." },

  { id: "lanche", refeicao: "Lanche antes do treino", nome: "Aveia com whey e banana", porcoes: 1, porcao: "1 tigela", tempo: "5 min",
    macros: { kcal: 459, p: 34, c: 70, g: 6 },
    ing: [i(60, "g", "aveia em flocos (6 colheres de sopa)"), i(30, "g", "whey zero lactose (1 dose)"), i(200, "ml", "água gelada"), i(1, "", "banana em rodelas"), i(0, "", "canela a gosto")],
    passos: [
      "Misture a aveia com metade da água e deixe 5 minutos para amolecer. Se preferir, deixe pronta na geladeira desde a noite anterior.",
      "Dissolva o whey no resto da água e junte à aveia.",
      "Cubra com a banana e a canela.",
      "Coma de 60 a 90 minutos antes do treino."
    ],
    guarda: "A aveia hidratada dura 1 dia na geladeira. Junte o whey só na hora." },

  { id: "ceia", refeicao: "Ceia", nome: "Ovos cozidos, maçã e amendoim", porcoes: 1, porcao: "1 prato", tempo: "12 min",
    macros: { kcal: 305, p: 16, c: 25, g: 17 },
    ing: [i(2, "", "ovos"), i(1, "", "maçã"), i(15, "g", "amendoim sem sal (1 colher de sopa cheia)")],
    passos: [
      "Ferva água numa panela pequena.",
      "Coloque os ovos com uma colher e conte 9 minutos.",
      "Passe os ovos para uma tigela com água fria por 2 minutos e descasque.",
      "Sirva com a maçã e o amendoim."
    ],
    guarda: "Ovos cozidos com casca duram 5 dias na geladeira: dá para fazer vários de uma vez." }
];

// Soma do dia, por refeição (os mesmos números da planilha).
var DIA = [
  { nome: "Café da manhã", kcal: 545, p: 31 },
  { nome: "Almoço", kcal: 704, p: 56 },
  { nome: "Lanche", kcal: 459, p: 34 },
  { nome: "Jantar", kcal: 599, p: 56 },
  { nome: "Ceia", kcal: 305, p: 16 }
];

var COMPRAS = [
  ["Peito de frango (cru)", "1,4 kg", "Almoços"], ["Patinho moído (cru)", "1,4 kg", "Jantares"],
  ["Arroz branco", "500 g", "Almoços"], ["Feijão carioca", "250 g", "Almoços"],
  ["Batata-doce", "2,1 kg", "Jantares"], ["Legumes e folhas para salada", "À vontade", "Almoços"],
  ["Cebola, alho, tomate, cenoura e abobrinha", "Para as receitas", "Almoços e jantares"],
  ["Ovos", "35 unidades", "Café e ceia"], ["Pão integral", "14 fatias", "Café da manhã"],
  ["Banana", "14 unidades", "Café e lanche"], ["Maçã", "7 unidades", "Ceia"],
  ["Leite zero lactose semidesnatado", "1,4 litro", "Café da manhã"], ["Aveia em flocos", "420 g", "Lanche"],
  ["Amendoim sem sal", "105 g", "Ceia"], ["Azeite de oliva", "150 ml", "Almoços e jantares"],
  ["Whey zero lactose e creatina", "7 doses e 21 g", "Lanche, e 3 g de creatina por dia"]
];

/* =========================================================
   ESTUDOS: cada regra dos programas e da calculadora aponta para um destes.
   "viu" é o que o estudo encontrou; "mudou" é o que ele decidiu aqui no Forja.
   ========================================================= */
var REFS = [
  { id: "volume", tema: "Treino", titulo: "Mais séries por semana, mais músculo", fonte: "Schoenfeld, Ogborn e Krieger. Journal of Sports Sciences, 2017. Meta-análise de 15 estudos.", url: "https://www.pubmed.gov/27433992/",
    viu: "O ganho de massa muscular cresce junto com o número de séries semanais por grupo muscular.",
    mudou: "Nos programas Força e estética e Ombros e costas, os grupos em foco recebem 10 séries ou mais por semana." },
  { id: "frequencia", tema: "Treino", titulo: "Cada músculo duas vezes por semana", fonte: "Schoenfeld, Ogborn e Krieger. Sports Medicine, 2016. Meta-análise.", url: "https://link.springer.com/10.1007/s40279-016-0543-8",
    viu: "Treinar um grupo muscular duas vezes por semana rendeu mais hipertrofia do que uma vez.",
    mudou: "Todos os programas passam por cada grupo grande pelo menos duas vezes na semana." },
  { id: "carga", tema: "Treino", titulo: "Carga pesada para força, qualquer carga para tamanho", fonte: "Schoenfeld, Grgic, Ogborn e Krieger. Journal of Strength and Conditioning Research, 2017. Lopez e colegas. Medicine and Science in Sports and Exercise, 2021.", url: "https://pubmed.ncbi.nlm.nih.gov/28834797/", url2: "https://pubmed.ncbi.nlm.nih.gov/33433148/",
    viu: "Cargas leves e pesadas dão hipertrofia parecida quando a série é levada perto do limite. Para força máxima, as cargas pesadas ganham.",
    mudou: "Os exercícios principais usam 3 a 6 repetições pesadas. Os acessórios ficam entre 8 e 15, que cansam menos as articulações." },
  { id: "descanso", tema: "Treino", titulo: "Descansar 3 minutos nos exercícios pesados", fonte: "Schoenfeld e colegas. Journal of Strength and Conditioning Research, 2016. 21 homens treinados, 8 semanas.", url: "https://pubmed.ncbi.nlm.nih.gov/26605807/",
    viu: "Quem descansou 3 minutos entre as séries ganhou mais força e mais músculo do que quem descansou 1 minuto.",
    mudou: "O cronômetro marca 3 minutos nos exercícios principais e de 1 a 2 minutos nos acessórios." },
  { id: "falha", tema: "Treino", titulo: "Não precisa ir até a falha", fonte: "Refalo, Helms, Trexler, Hamilton e Fyfe. Sports Medicine, 2023. Meta-análise de 15 estudos.", url: "https://pubmed.ncbi.nlm.nih.gov/36334240/",
    viu: "Levar a série até a falha trouxe vantagem mínima para a hipertrofia em relação a parar um pouco antes.",
    mudou: "A regra da semana manda parar com 1 a 3 repetições de folga. Isso protege os ombros e deixa energia para as séries seguintes." },
  { id: "powerlifters", tema: "Treino", titulo: "Como os powerlifters ganham força com pouco volume", fonte: "Androulakis-Korakakis e colegas. Frontiers in Sports and Active Living, 2021. Entrevistas, questionários e dois experimentos com atletas de powerlifting.", url: "https://pubmed.ncbi.nlm.nih.gov/34527944/",
    viu: "Poucas séries pesadas, com esforço de 7,5 a 9,5 em 10, por 6 a 12 semanas já aumentam a força. Os atletas usam de 1 a 3 acessórios por levantamento, com 6 a 10 repetições.",
    mudou: "O programa Força e estética tem poucas séries pesadas por levantamento principal e de 1 a 3 acessórios para cada um, dentro de um ciclo de 8 semanas." },
  { id: "fisiculturismo-treino", tema: "Treino", titulo: "Treino de fisiculturistas naturais", fonte: "Helms, Fitschen, Aragon, Cronin e Schoenfeld. Journal of Sports Medicine and Physical Fitness, 2015. Revisão.", url: "https://ro.ecu.edu.au/ecuworkspost2013/1869",
    viu: "O treino de força é o que segura a massa muscular quando a pessoa come menos do que gasta.",
    mudou: "Mesmo em déficit, o Forja não corta os exercícios pesados: corta séries só na semana leve." },
  { id: "proteina", tema: "Dieta", titulo: "Proteína: 1,6 g por quilo já entrega quase tudo", fonte: "Morton e colegas. British Journal of Sports Medicine, 2018. Meta-análise de 49 estudos com 1.863 pessoas.", url: "https://pubmed.ncbi.nlm.nih.gov/28698222/",
    viu: "Acima de cerca de 1,6 g de proteína por quilo de peso por dia, o ganho extra de massa magra com o treino deixa de aparecer.",
    mudou: "A calculadora oferece 1,6, 2,0 e 2,2 g por quilo. O padrão é 2,0, com folga para quem está em déficit." },
  { id: "fisiculturismo-dieta", tema: "Dieta", titulo: "Dieta de fisiculturistas naturais", fonte: "Helms, Aragon e Fitschen. Journal of the International Society of Sports Nutrition, 2014. Revisão.", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4033492",
    viu: "Para perder gordura sem perder músculo, a revisão recomenda emagrecer devagar, entre 0,5% e 1% do peso por semana, com proteína alta calculada pela massa magra.",
    mudou: "A calculadora mostra o ritmo em porcentagem do peso e avisa quando passa de 1% por semana. Com o percentual de gordura preenchido, dá para calcular a proteína pela massa magra." },
  { id: "atletas-fisico", tema: "Dieta", titulo: "Nutrição de atletas de físico", fonte: "Roberts, Helms, Trexler e Fitschen. Journal of Human Kinetics, 2020. Revisão.", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7052702",
    viu: "Revisão que atualiza as recomendações de 2014 para atletas julgados pela estética, homens e mulheres.",
    mudou: "Serviu de base para dividir a proteína entre as refeições e para a opção de comer mais carboidrato nos dias de treino." }
];

/* =========================================================
   PROGRAMAS DE TREINO
   Base é o plano original. Os outros dois são para depois da readaptação.
   ========================================================= */
var DESC_QUA = { id: "qua", js: 3, curto: "Qua", nome: "Quarta: descanso", foco: "Descanso", descanso: true, ex: [ e("Caminhada", 1, "30 min", 0, "mobilidade", "Ritmo que permita conversar.") ] };
var DESC_DOM = { id: "dom", js: 0, curto: "Dom", nome: "Domingo: descanso", foco: "Descanso", descanso: true, ex: [ e("Caminhada (opcional)", 1, "30 min", 0, "mobilidade") ] };

var DIAS_FORCA = [
  { id: "seg", js: 1, curto: "Seg", nome: "Segunda: superiores, força", foco: "Força sup.", ex: [
    e("Rotação externa na polia ou elástico", 2, "15", 30, "ombros", "Aquecimento. Carga leve."),
    p("Supino reto com barra ou halteres", 4, "4 a 6", 180, "peito", "Faça 2 ou 3 séries de aquecimento subindo a carga. Se o ombro reclamar, use halteres com pegada neutra."),
    p("Remada curvada ou remada apoiada", 4, "5 a 8", 150, "costas", "Tronco firme, sem embalo."),
    e("Desenvolvimento com halteres, pegada neutra", 3, "6 a 10", 120, "ombros", "Acessório do supino."),
    e("Puxada frente, pegada neutra", 3, "6 a 10", 120, "costas"),
    e("Elevação lateral com halteres", 3, "12 a 15", 60, "ombros"),
    e("Tríceps corda", 3, "10 a 12", 60, "braco")
  ] },
  { id: "ter", js: 2, curto: "Ter", nome: "Terça: inferiores, força", foco: "Força inf.", ex: [
    p("Agachamento livre", 4, "4 a 6", 180, "pernas", "Faça 2 ou 3 séries de aquecimento subindo a carga. Profundidade igual em todas as repetições."),
    p("Levantamento terra romeno", 3, "6 a 8", 180, "pernas", "Coluna reta. Desça até sentir alongar atrás da coxa."),
    e("Leg press", 3, "8 a 10", 120, "pernas", "Acessório do agachamento."),
    e("Mesa flexora", 3, "8 a 12", 90, "pernas"),
    e("Panturrilha em pé", 3, "8 a 12", 60, "pernas"),
    e("Prancha", 3, "30 a 45 s", 60, "abdomen")
  ] },
  DESC_QUA,
  { id: "qui", js: 4, curto: "Qui", nome: "Quinta: superiores, volume", foco: "Volume sup.", ex: [
    e("Rotação externa na polia ou elástico", 2, "15", 30, "ombros", "Aquecimento."),
    e("Supino inclinado com halteres", 3, "8 a 12", 120, "peito"),
    e("Remada baixa na polia", 3, "8 a 12", 120, "costas"),
    e("Peck deck (crucifixo na máquina)", 3, "12 a 15", 90, "peito"),
    e("Pulldown com braços estendidos", 3, "12 a 15", 60, "costas"),
    e("Elevação lateral na polia", 3, "12 a 15", 60, "ombros"),
    e("Rosca inclinada com halteres", 3, "10 a 12", 90, "braco"),
    e("Tríceps francês com halter", 3, "10 a 12", 90, "braco")
  ] },
  { id: "sex", js: 5, curto: "Sex", nome: "Sexta: inferiores, volume e terra", foco: "Volume inf.", ex: [
    p("Levantamento terra (barra reta ou hexagonal)", 3, "3 a 5", 180, "pernas", "Técnica antes de carga. Sem prática no movimento, fique no terra romeno até aprender com um professor."),
    e("Agachamento búlgaro", 3, "8 a 12 por perna", 120, "pernas"),
    e("Cadeira extensora", 3, "12 a 15", 60, "pernas"),
    e("Cadeira flexora", 3, "10 a 15", 90, "pernas"),
    e("Elevação pélvica", 3, "8 a 12", 120, "pernas"),
    e("Abdominal na polia", 3, "10 a 15", 60, "abdomen")
  ] },
  { id: "sab", js: 6, curto: "Sáb", nome: "Sábado: ombros e braços", foco: "Estética", ex: [
    e("Rotação externa na polia ou elástico", 2, "15", 30, "ombros", "Aquecimento."),
    e("Desenvolvimento na máquina", 3, "8 a 12", 120, "ombros", "Pegada neutra se a máquina permitir."),
    e("Elevação lateral com halteres", 4, "12 a 15", 60, "ombros"),
    e("Crucifixo inverso", 3, "12 a 15", 60, "ombros"),
    e("Face pull", 3, "12 a 15", 60, "ombros", "Fortalece a parte de trás do ombro."),
    e("Rosca direta", 3, "8 a 12", 60, "braco"),
    e("Rosca martelo", 3, "10 a 12", 60, "braco"),
    e("Tríceps corda", 3, "10 a 15", 60, "braco")
  ] },
  DESC_DOM
];

var DIAS_V = [
  { id: "seg", js: 1, curto: "Seg", nome: "Segunda: costas e ombros A", foco: "Costas A", ex: [
    e("Rotação externa na polia ou elástico", 2, "15", 30, "ombros", "Aquecimento."),
    e("Puxada frente, pegada neutra", 4, "8 a 12", 120, "costas", "Largura das costas."),
    e("Remada apoiada (cavalinho ou máquina)", 4, "8 a 12", 120, "costas"),
    e("Desenvolvimento com halteres, pegada neutra", 3, "8 a 12", 120, "ombros"),
    e("Elevação lateral com halteres", 4, "12 a 15", 60, "ombros", "É o exercício que mais alarga o ombro."),
    e("Crucifixo inverso", 3, "12 a 15", 60, "ombros"),
    e("Rosca direta", 3, "10 a 12", 60, "braco")
  ] },
  { id: "ter", js: 2, curto: "Ter", nome: "Terça: inferiores A", foco: "Inferiores A", ex: [
    e("Agachamento livre ou hack", 3, "6 a 10", 180, "pernas", "Faça 2 séries leves de aquecimento antes."),
    e("Leg press", 3, "10 a 12", 120, "pernas"),
    e("Mesa flexora", 3, "10 a 12", 90, "pernas"),
    e("Panturrilha em pé", 3, "10 a 15", 60, "pernas"),
    e("Abdominal na polia", 3, "10 a 15", 60, "abdomen")
  ] },
  DESC_QUA,
  { id: "qui", js: 4, curto: "Qui", nome: "Quinta: peito e ombros", foco: "Peito", ex: [
    e("Rotação externa na polia ou elástico", 2, "15", 30, "ombros", "Aquecimento."),
    e("Supino inclinado com halteres", 4, "8 a 12", 150, "peito", "A parte de cima do peito pesa mais no visual."),
    e("Peck deck (crucifixo na máquina)", 3, "12 a 15", 90, "peito"),
    e("Desenvolvimento na máquina", 3, "10 a 12", 120, "ombros", "Pegada neutra se a máquina permitir."),
    e("Elevação lateral na polia", 4, "12 a 15", 60, "ombros"),
    e("Tríceps francês com halter", 3, "10 a 12", 90, "braco"),
    e("Tríceps corda", 3, "12 a 15", 60, "braco")
  ] },
  { id: "sex", js: 5, curto: "Sex", nome: "Sexta: costas e ombros B", foco: "Costas B", ex: [
    e("Puxada frente ou barra fixa assistida", 4, "6 a 10", 150, "costas"),
    e("Remada baixa na polia", 3, "8 a 12", 120, "costas"),
    e("Pulldown com braços estendidos", 3, "12 a 15", 60, "costas"),
    e("Face pull", 3, "12 a 15", 60, "ombros", "Fortalece a parte de trás do ombro."),
    e("Elevação lateral com halteres", 3, "15 a 20", 60, "ombros", "Carga leve, sem embalo."),
    e("Rosca inclinada com halteres", 3, "10 a 12", 90, "braco"),
    e("Rosca martelo", 3, "10 a 12", 60, "braco")
  ] },
  { id: "sab", js: 6, curto: "Sáb", nome: "Sábado: inferiores B", foco: "Inferiores B", ex: [
    e("Levantamento terra romeno", 3, "8 a 10", 180, "pernas", "Coluna reta. Desça até sentir alongar atrás da coxa."),
    e("Agachamento búlgaro", 3, "8 a 12 por perna", 120, "pernas"),
    e("Cadeira flexora", 3, "10 a 15", 90, "pernas"),
    e("Elevação pélvica", 3, "8 a 12", 120, "pernas"),
    e("Panturrilha sentado", 3, "12 a 15", 60, "pernas"),
    e("Prancha", 3, "30 a 45 s", 60, "abdomen")
  ] },
  DESC_DOM
];

var PROGRAMAS = [
  { id: "base", nome: "Base: recomposição", dias: DIAS,
    resumo: "O plano original, com 3 séries por exercício. É o ponto de partida para quem está voltando a treinar.",
    quando: "Use nas primeiras 4 a 8 semanas depois da pausa.",
    porque: [
      { texto: "Cada grupo muscular aparece duas vezes na semana.", ref: "frequencia" },
      { texto: "As séries param antes da falha.", ref: "falha" }
    ] },
  { id: "forca", nome: "Força e estética", dias: DIAS_FORCA,
    resumo: "Quatro levantamentos principais pesados (supino, remada, agachamento e terra) e acessórios para dar forma ao corpo.",
    quando: "Comece depois de pelo menos 4 semanas no programa Base, com os ombros sem dor.",
    porque: [
      { texto: "Principais com 3 a 6 repetições pesadas, porque força máxima pede carga alta.", ref: "carga" },
      { texto: "Poucas séries pesadas e de 1 a 3 acessórios por levantamento, como fazem os powerlifters.", ref: "powerlifters" },
      { texto: "Três minutos de descanso nos principais.", ref: "descanso" },
      { texto: "Dez séries ou mais por semana para peito, costas, ombros e pernas.", ref: "volume" }
    ] },
  { id: "ombros-costas", nome: "Estética: ombros e costas", dias: DIAS_V,
    resumo: "Mais volume para ombros e costas, que alargam a parte de cima do corpo e afinam a cintura no visual. Pernas e peito seguem em manutenção forte.",
    quando: "Use quando a força já estiver andando e o foco for o formato do corpo.",
    porque: [
      { texto: "Costas com cerca de 18 séries semanais e ombros laterais com 11, porque mais séries rendem mais músculo.", ref: "volume" },
      { texto: "Repetições entre 8 e 20, que crescem tanto quanto as pesadas e poupam o ombro.", ref: "carga" },
      { texto: "Tudo parando com 1 a 2 repetições de folga.", ref: "falha" }
    ] }
];


export { CURSO, VIDEO, GRUPO, RECEITAS, DIA, COMPRAS, PROGRAMAS, REFS }
