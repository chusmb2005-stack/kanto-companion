// Datos estáticos de Pokémon Rojo Fuego / Verde Hoja (Gen 3).
// Los equipos de líderes se han escrito de memoria: los niveles pueden variar 1-2 puntos respecto al juego.
window.STATIC = {
  types: ["normal","fire","water","electric","grass","ice","fighting","poison","ground","flying","psychic","bug","rock","ghost","dragon","dark","steel"],
  typeEs: { normal:"Normal", fire:"Fuego", water:"Agua", electric:"Eléctrico", grass:"Planta", ice:"Hielo", fighting:"Lucha", poison:"Veneno", ground:"Tierra",
    flying:"Volador", psychic:"Psíquico", bug:"Bicho", rock:"Roca", ghost:"Fantasma", dragon:"Dragón", dark:"Siniestro", steel:"Acero" },
  // En Gen 3 la categoría del movimiento (física/especial) depende de su tipo
  specialTypes: ["fire","water","grass","electric","psychic","ice","dragon","dark"],
  // chart[atacante][defensor] = multiplicador (si falta, x1). Reglas de Gen 2-5.
  chart: {
    normal:{rock:.5,steel:.5,ghost:0},
    fire:{fire:.5,water:.5,grass:2,ice:2,bug:2,rock:.5,dragon:.5,steel:2},
    water:{fire:2,water:.5,grass:.5,ground:2,rock:2,dragon:.5},
    electric:{water:2,electric:.5,grass:.5,ground:0,flying:2,dragon:.5},
    grass:{fire:.5,water:2,grass:.5,poison:.5,ground:2,flying:.5,bug:.5,rock:2,dragon:.5,steel:.5},
    ice:{fire:.5,water:.5,grass:2,ice:.5,ground:2,flying:2,dragon:2,steel:.5},
    fighting:{normal:2,ice:2,poison:.5,flying:.5,psychic:.5,bug:.5,rock:2,ghost:0,dark:2,steel:2},
    poison:{grass:2,poison:.5,ground:.5,rock:.5,ghost:.5,steel:0},
    ground:{fire:2,electric:2,grass:.5,poison:2,flying:0,bug:.5,rock:2,steel:2},
    flying:{electric:.5,grass:2,fighting:2,bug:2,rock:.5,steel:.5},
    psychic:{fighting:2,poison:2,psychic:.5,dark:0,steel:.5},
    bug:{fire:.5,grass:2,fighting:.5,poison:.5,flying:.5,psychic:2,ghost:.5,dark:2,steel:.5},
    rock:{fire:2,ice:2,fighting:.5,ground:.5,flying:2,bug:2,steel:.5},
    ghost:{normal:0,psychic:2,ghost:2,dark:.5,steel:.5},
    dragon:{dragon:2,steel:.5},
    dark:{fighting:.5,psychic:2,ghost:2,dark:.5,steel:.5},
    steel:{fire:.5,water:.5,electric:.5,ice:2,rock:2,steel:.5}
  },
  natures: [
    ["Fuerte"],["Huraña","attack","defense"],["Audaz","attack","speed"],["Firme","attack","special-attack"],["Pícara","attack","special-defense"],
    ["Osada","defense","attack"],["Dócil"],["Plácida","defense","speed"],["Agitada","defense","special-attack"],["Floja","defense","special-defense"],
    ["Miedosa","speed","attack"],["Activa","speed","defense"],["Seria"],["Alegre","speed","special-attack"],["Ingenua","speed","special-defense"],
    ["Modesta","special-attack","attack"],["Afable","special-attack","defense"],["Mansa","special-attack","speed"],["Tímida"],["Alocada","special-attack","special-defense"],
    ["Serena","special-defense","attack"],["Amable","special-defense","defense"],["Grosera","special-defense","speed"],["Cauta","special-defense","special-attack"],["Rara"]
  ],
  statNames: [["hp","PS"],["attack","Ataque"],["defense","Defensa"],["special-attack","At. esp."],["special-defense","Def. esp."],["speed","Velocidad"]],

  // Paradas de la ruta. team: [id Pokédex, nivel]
  stops: [
    { id:"paleta", name:"Pueblo Paleta", kind:"Pueblo", tasks:["Elige tu Pokémon inicial en el laboratorio del Prof. Oak","Combate contra tu rival"],
      note:"Tu rival escoge el inicial que tiene ventaja de tipo sobre el tuyo, así que su equipo depende de tu elección." },
    { id:"verde1", name:"Ciudad Verde y Ruta 1", kind:"Ciudad", tasks:["Recoge el paquete en la Tienda Poké","Entrega el paquete al Prof. Oak y recibe la Pokédex y las Poké Ball","Captura al menos un Pokémon nuevo en la Ruta 1"] },
    { id:"bosque", name:"Ruta 2 y Bosque Verde", kind:"Zona", tasks:["Cruza el Bosque Verde (muchos entrenadores Bicho)","Opcional: captura un Pikachu","Opcional: captura un Pokémon Bicho para tener algo de variedad"],
      note:"Ya puedes ir en dirección Ciudad Plateada. Más adelante volverás a la Ruta 2 con Corte para cruzar árboles." },
    { id:"plateada", name:"Ciudad Plateada", kind:"Gimnasio", tasks:["Visita el Museo (opcional)","Vence a Brock, líder de tipo Roca"],
      gym:{ leader:"Brock", badge:"Medalla Roca", type:"rock", team:[[74,12],[95,14]], reward:"MT39 Tumba Rocas", tip:"Planta, Agua y Lucha son muy efectivos. Cuidado con Excavar si usas un Pokémon de Fuego o Volador." } },
    { id:"moon", name:"Rutas 3 y 4 y Monte Moon", kind:"Cueva", tasks:["Cruza la Ruta 3 (varios entrenadores)","Atraviesa el Monte Moon","Elige un fósil (Domo o Concha) en la cueva","Vence al Equipo Rocket del Monte Moon"],
      note:"Para tener Pokémon de tipo Roca/Agua antiguos necesitarás llevar el fósil al laboratorio de Isla Canela más adelante." },
    { id:"celeste", name:"Ciudad Celeste", kind:"Gimnasio", tasks:["Vence a tu rival en la Ruta 22 si te lo encuentras","Combate contra tu rival en la Ruta 24 (puente)","Vence a Misty, líder de tipo Agua","Entra en la casa de Bill (Ruta 25) y consigue el Billete S.S.","Recoge la MT28 Excavar en la casa robada"],
      gym:{ leader:"Misty", badge:"Medalla Cascada", type:"water", team:[[120,18],[121,21]], reward:"MT03 Pulso Agua", tip:"Planta y Eléctrico son lo mejor. Staryu y Starmie no tienen muchos movimientos de ataque variados." } },
    { id:"carmin", name:"Ciudad Carmín", kind:"Gimnasio", tasks:["Sube al S.S. Anne y consigue la MO01 Corte del capitán","Combate contra tu rival en el barco","Usa Corte para llegar al gimnasio (el cubo de basura con el interruptor)","Vence a Lt. Surge, líder de tipo Eléctrico"],
      gym:{ leader:"Lt. Surge", badge:"Medalla Trueno", type:"electric", team:[[100,21],[25,18],[26,24]], reward:"MT34 Descarga", tip:"Los de tipo Tierra son inmunes a los ataques Eléctricos: Geodude o Sandshrew lo ponen fácil." } },
    { id:"roca", name:"Túnel Roca y rutas 9–10", kind:"Cueva", tasks:["Consigue la Bicicleta con el vale de Ciudad Celeste","Consigue la MO05 Destello (el ayudante del Prof. Oak pide 10 especies)","Atraviesa el Túnel Roca","Opcional: Central Energía (Zapdos)"] },
    { id:"lavanda", name:"Pueblo Lavanda", kind:"Pueblo", tasks:["Visita la Torre Pokémon (todavía no puedes pasar de la planta 5 sin el Escáner Silph)","Descubre la casa de Mr. Fuji en la base de la torre"] },
    { id:"azulona", name:"Ciudad Azulona", kind:"Gimnasio", tasks:["Compra los Pokémon de los premios del Casino (opcional)","Descubre el escondite del Equipo Rocket bajo el Casino y consigue el Escáner Silph","Vence a Erika, líder de tipo Planta"],
      gym:{ leader:"Erika", badge:"Medalla Arcoíris", type:"grass", team:[[71,29],[114,24],[45,29]], reward:"MT19 Drenaje", tip:"Fuego, Hielo y Volador son muy fuertes. Cuidado con el sueño: lleva Despertar si puedes." } },
    { id:"torre", name:"Torre Pokémon", kind:"Torre", tasks:["Usa el Escáner Silph para ver a los fantasmas","Rescata a Mr. Fuji","Consigue la Flauta Poké para despertar a Snorlax"] },
    { id:"vuelo", name:"Rutas 12 a 18", kind:"Ruta", tasks:["Despierta a Snorlax con la Flauta Poké (Ruta 12 / Ruta 16)","Consigue la MO02 Vuelo en la casa de la Ruta 16","Ve en bici por el Camino de la Bicicleta (Ruta 17)"] },
    { id:"fucsia", name:"Ciudad Fucsia", kind:"Gimnasio", tasks:["Entra en la Zona Safari","Consigue la MO03 Surf en la casa secreta de la Zona Safari","Entrega los Dientes de Oro a la guardia y consigue la MO04 Fuerza","Vence a Koga, líder de tipo Veneno"],
      gym:{ leader:"Koga", badge:"Medalla Alma", type:"poison", team:[[109,37],[89,39],[109,37],[110,43]], reward:"MT06 Tóxico", tip:"Tierra y Psíquico funcionan bien. Los Pokémon de tipo Acero resisten el veneno por completo." } },
    { id:"azafran", name:"Ciudad Azafrán", kind:"Gimnasio", tasks:["Consigue el Té en Ciudad Azulona para que los guardias te dejen pasar","Libera Silph S.A. del Equipo Rocket (consigues un Lapras)","Vence a Sabrina, líder de tipo Psíquico","Opcional: reta al Dojo de Kárate para llevarte un Hitmonlee o un Hitmonchan"],
      gym:{ leader:"Sabrina", badge:"Medalla Pantano", type:"psychic", team:[[64,38],[122,37],[49,38],[65,43]], reward:"MT04 Paz Mental", tip:"Los tipos Bicho, Fantasma y Siniestro son fuertes. Alakazam es muy rápido: golpea primero o aguanta con un tanque especial." } },
    { id:"canela", name:"Isla Canela", kind:"Gimnasio", tasks:["Viaja en barco o por mar (Surf) desde Ciudad Fucsia / Carmín","Entra en la Mansión Pokémon y busca la Llave Secreta","Vence a Blaine, líder de tipo Fuego","Opcional: resucita un fósil en el laboratorio"],
      gym:{ leader:"Blaine", badge:"Medalla Volcán", type:"fire", team:[[58,42],[77,40],[78,42],[59,47]], reward:"MT38 Llamarada", tip:"Agua, Tierra y Roca son perfectos. Lleva Antiquemar si tienes." } },
    { id:"verde2", name:"Ciudad Verde (gimnasio)", kind:"Gimnasio", tasks:["Vuelve a Ciudad Verde; el gimnasio estará abierto con 7 medallas","Vence a Giovanni, líder de tipo Tierra"],
      gym:{ leader:"Giovanni", badge:"Medalla Tierra", type:"ground", team:[[111,45],[51,42],[31,44],[34,45],[112,50]], reward:"MT26 Terremoto", tip:"Agua, Planta y Hielo, que dan golpes fuertes a casi todo su equipo. Evita Eléctrico." } },
    { id:"victoria", name:"Rutas 22–23 y Calle Victoria", kind:"Cueva", tasks:["Combate contra tu rival en la Ruta 22 (si te lo encuentras)","Muestra tus 8 medallas en la Ruta 23","Resuelve los puzles de Fuerza de la Calle Victoria","Opcional: Moltres, Zapdos y Articuno son legendarios en sus respectivos lugares"] },
    { id:"liga", name:"Liga Pokémon", kind:"Liga", tasks:["Lorelei","Bruno","Agatha","Lance","Campeón: tu rival"],
      elite:[
        { leader:"Lorelei", type:"ice", team:[[87,54],[91,53],[80,54],[124,56],[131,56]], tip:"Eléctrico, Lucha y Roca. Suele ir lenta, aguanta y golpea." },
        { leader:"Bruno", type:"fighting", team:[[95,53],[107,55],[106,55],[95,56],[68,58]], tip:"Psíquico y Volador. Tipo Agua o Planta contra los Onix." },
        { leader:"Agatha", type:"ghost", team:[[94,54],[42,54],[93,53],[24,56],[94,58]], tip:"Psíquico es muy bueno, pero los Gengar son rápidos. Cuidado con los efectos de estado." },
        { leader:"Lance", type:"dragon", team:[[130,56],[148,54],[148,54],[142,58],[149,60]], tip:"Hielo y Eléctrico. Dragonite y Dragonair pierden mucho contra Hielo." }
      ],
      note:"El Campeón (tu rival) usa un equipo que depende de tu inicial. Descansa y cura antes de entrar: no puedes salir entre combates." },
    { id:"sevi", name:"Después de la Liga", kind:"Final", tasks:["Viaja a las Islas Sevi desde Ciudad Canela","Explora la Cueva Celeste (Mewtwo)","Completa la Pokédex Nacional"],
      note:"Aquí tienes los Pokémon legendarios y varias zonas nuevas con capturas que no están en Kanto." }
  ]
};
