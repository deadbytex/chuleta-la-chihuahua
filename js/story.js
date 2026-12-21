/*
 * Chuleta, la chihuahua negra — Guion de la novela interactiva.
 *
 * Cada escena tiene:
 *   chapter : número de capítulo (1..5)
 *   title   : título del capítulo
 *   bg      : imagen de fondo (carpeta assets/images)
 *   lines   : narración (sin "who") y diálogos (con "who").
 *             "mood" cambia el retrato de Chuleta: feliz | valiente | astuta | sorprendida | tierna
 *   choice  : pregunta + opciones. Cada opción suma un punto (valentia | astucia | ternura),
 *             reproduce su "reply" y luego el "outro" común antes de pasar a la escena "next".
 *             La última elección termina en uno de los tres finales ("ending").
 *
 * Los finales tienen en cuenta las decisiones anteriores (puntos y "flags").
 */
(function () {
  'use strict';

  var CLOSINGS = {
    valentia: '¿Mi secreto? Que ser valiente no es no tener miedo. Es tener miedo y ladrar igual.',
    astucia: '¿Mi secreto? Pensar primero, ladrar después. Y no dar nunca un paso sin un buen plan.',
    ternura: '¿Mi secreto? Que un ladrido abre puertas, pero un trozo de hueso compartido abre corazones.'
  };

  // Devuelve el punto fuerte de Chuleta según las decisiones del jugador.
  function strongest(state) {
    if (state.valentia >= state.astucia && state.valentia >= state.ternura) return 'valentia';
    if (state.astucia >= state.ternura) return 'astucia';
    return 'ternura';
  }

  function cierre(state) {
    return CLOSINGS[strongest(state)];
  }

  var STORY = {
    totalChapters: 5,
    moods: ['feliz', 'valiente', 'astuta', 'sorprendida', 'tierna'],
    tags: {
      'Chuleta': '#c8441f',
      'Luis': '#2a7466',
      'Doña Croqueta': '#9c4a78',
      'Don Bigotes': '#c96a16'
    },
    finalBgs: 'bg-atardecer.webp',

    scenes: {

      /* ================= CAPÍTULO 1 ================= */
      salon: {
        chapter: 1,
        title: 'El anuncio',
        bg: 'bg-salon.webp',
        lines: [
          { mood: 'feliz', text: 'Me llamo Chuleta. Soy una chihuahua negra, pequeña como un calcetín con opiniones y valiente como un león... si el león midiera veinte centímetros y pidiera la cena a las siete.' },
          { text: 'Vivo con Luis, que es buena persona y mejor rascador de barrigas. Mis aficiones: dormir en el sofá, vigilar al repartidor y hacer guardia junto a la nevera, por si acaso.' },
          { mood: 'sorprendida', text: 'Esta mañana, Luis entra en el salón con una sonrisa enorme y una noticia todavía más grande.' },
          { who: 'Luis', text: '¡Chuleta! ¡Despierta, campeona! Hoy es la Fiesta del Barrio y hay concurso: elige a la Chihuahua Más Valiente del Parque. Y el premio es... ¡el Hueso de Oro!' },
          { who: 'Chuleta', mood: 'sorprendida', text: '¿El Hueso de Oro? ¿De los de verdad? ¿De los que brillan y todo?' },
          { who: 'Luis', text: 'De los que brillan y todo. Bueno, es una galleta gigante bañada en oro comestible. Pero brilla que da gusto.' },
          { mood: 'astuta', text: 'Un hueso gigante. Bañado en oro. Para mí. Mi estómago y yo acabamos de firmar un acuerdo de colaboración.' }
        ],
        choice: {
          prompt: '¿Cómo recibe Chuleta la noticia?',
          options: [
            {
              text: '¡A por el Hueso de Oro!',
              effect: { valentia: 1 },
              reply: [
                { who: 'Chuleta', mood: 'valiente', text: '¡Guau! ¡Guau, guau, GUAU! ¡Que nadie me espere despierta, que salgo corriendo hacia la fama!' },
                { text: 'Luis se ríe y me pone la mano en la cabeza. Casi me tapa entera. Casi.' },
                { who: 'Luis', text: 'Así me gusta, con carácter. Pero primero, desayuno. Vamos a la cocina, campeona. Y cuidado con el Monstruo Rugiente, que hoy está de mal humor.' }
              ]
            },
            {
              text: '¿Y hay desayuno?',
              effect: { astucia: 1 },
              reply: [
                { who: 'Chuleta', mood: 'astuta', text: 'Un momento. ¿El concurso es antes o después del desayuno? Porque una campeona no negocia con el estómago vacío.' },
                { who: 'Luis', text: 'Después. He hecho tortillas recién hechas. Bueno, y una tortilla para ti, que ya te conozco.' },
                { text: 'Tortillas recién hechas. El concurso ya no es lo más importante de mi vida. Bueno, sí. Pero empatado.' },
                { who: 'Luis', text: 'Vamos a la cocina. Y no mires mucho rato al Monstruo Rugiente, que hoy está de mal humor.' }
              ]
            }
          ],
          next: 'cocina'
        }
      },

      /* ================= CAPÍTULO 2 ================= */
      cocina: {
        chapter: 2,
        title: 'El Monstruo Rugiente',
        bg: 'bg-cocina.webp',
        lines: [
          { mood: 'sorprendida', text: 'La cocina huele a tortilla caliente y a mantequilla. En la encimera, una pila de tortillas doradas. En el suelo... él.' },
          { text: 'Redondo. Verde azulado. Con un hocico larguísimo y un rugido que hace temblar las cucharas. Yo le llamo el Monstruo Rugiente. Luis le llama «la aspiradora».' },
          { who: 'Luis', text: '¡Ay, perdón! Se ha quedado encendida. ¡Chuleta, no te acerques, que hace mucho ruido y luego pasa lo que pasa!' },
          { mood: 'astuta', text: 'El Monstruo avanza hacia mi rincón favorito. Y entre él y yo están las tortillas. Esto es una emergencia nacional.' }
        ],
        choice: {
          prompt: '¿Qué hace Chuleta para llegar a las tortillas?',
          options: [
            {
              text: 'Enfrentarme al Monstruo con un ladrido de guerra',
              effect: { valentia: 1 },
              reply: [
                { mood: 'valiente', text: 'Respiro hondo, me planto en mitad de la cocina y suelto el ladrido más valiente de mi repertorio: ¡GUAU! ¡GUAU! ¡GUAU!' },
                { text: 'El Monstruo se calla de golpe. O eso me gusta pensar. En realidad, Luis ha desenchufado el cable.' },
                { who: 'Luis', text: '¡Bravo! Le has dado miedo hasta a la aspiradora. Toma, campeona: tortilla para la guerrera.' },
                { mood: 'feliz', text: 'Gano yo. Como siempre. Bueno, casi siempre.' }
              ]
            },
            {
              text: 'Rodearlo por la espalda con sigilo táctico',
              effect: { astucia: 1 },
              reply: [
                { mood: 'astuta', text: 'Ninguna chihuahua que se precie cruza la cocina en línea recta. Yo voy pegada a los armarios, paso a paso, sin que me oiga ni el suelo.' },
                { mood: 'feliz', text: 'El Monstruo mira a la izquierda. Yo estoy a la derecha. El Monstruo mira a la derecha. Yo ya estoy encima de la silla.' },
                { who: 'Luis', text: '¿Pero qué haces ahí arriba, saltimbanqui? Toma tu tortilla, que te la has ganado con notas.' }
              ]
            },
            {
              text: 'Poner mi mirada más tierna',
              effect: { ternura: 1 },
              reply: [
                { mood: 'tierna', text: 'Levanto las orejas. Inclino la cabeza. Abro mucho, muchísimo los ojos. Es mi técnica secreta. No falla.' },
                { who: 'Luis', text: 'Ay, no, no, no. Esa mirada no vale. ¡Es trampa! ...Vale, vale. Te doy la tortilla y te apago el monstruo. Pero que conste que me has ganado.' },
                { mood: 'feliz', text: 'Nunca falla. Los humanos dicen que no se les puede comprar con comida. Los humanos no saben nada.' }
              ]
            }
          ],
          outro: [
            { who: 'Luis', text: 'Espera, que si vas a un concurso necesitas una capa de superheroína. Como la de los cómics. Todo el mundo sabe que sin capa no se puede una llamar superheroína.' },
            { mood: 'feliz', text: 'Me anuda su pañuelo rojo al cuello. Me queda enorme, me tapa medio lomo y es lo más bonito que me he puesto en la vida.' },
            { who: 'Luis', text: '¡Chuleta, la Chihuahua Más Valiente del Parque! Bueno, y del salón. Y de la cocina. Y de mi corazón.' },
            { mood: 'valiente', text: 'Salgo disparada hacia el parque. Bueno, disparada. A mi velocidad, que es más bien poca.' }
          ],
          next: 'parque'
        }
      },

      /* ================= CAPÍTULO 3 ================= */
      parque: {
        chapter: 3,
        title: 'El listón de Doña Croqueta',
        bg: 'bg-parque.webp',
        lines: [
          { mood: 'feliz', text: 'El parque está irreconocible. Banderines de colores, farolillos, mesas con manteles y un olor a fiesta que se puede morder.' },
          { text: 'Nada más llegar, una chihuahua mayor con un moño rosa y una rebeca lila me sale al paso. Es Doña Croqueta, la vecina del cuarto. La única perra del barrio que sabe más chismes que el portero.' },
          { who: 'Doña Croqueta', text: '¡Chuleta, criatura! Qué guapa vienes con esa capita. Ay, ay, ay... pero qué desastre soy.' },
          { who: 'Chuleta', text: '¿Qué le pasa, Doña Croqueta?' },
          { who: 'Doña Croqueta', text: 'Que se me ha escapado mi listón de la suerte. El rosa. El de los días importantes. Ha salido volando con el viento y ha ido a parar... ahí.' },
          { mood: 'sorprendida', text: 'Sigo su mirada. El listón rosa asoma de una cesta de mimbre junto a la fuente. La cesta de los premios. Y de la siesta de Don Bigotes.' },
          { text: 'Don Bigotes es un gato naranja del tamaño de una maleta. Se hace llamar «Emperador del Parque». Ahora mismo ocupa dos mantas, una cesta y el fresco, con una corona de cartón dorado torcida en la cabeza.' },
          { who: 'Don Bigotes', text: 'Mmm... Huelo a perro pequeño. Y a ambición. ¿Qué queréis, criaturas?' },
          { who: 'Chuleta', mood: 'valiente', text: 'Vengo a por el listón de Doña Croqueta. Y de paso, a por el Hueso de Oro.' },
          { who: 'Don Bigotes', text: 'El listón está en mi cesta. Lo confiscué anoche: brillaba demasiado para mi gusto. Y el Hueso de Oro tendrás que ganártelo. Si es que llegas, claro.' }
        ],
        choice: {
          prompt: '¿Cómo recupera Chuleta el listón?',
          options: [
            {
              text: 'Desafiar a Don Bigotes a un duelo de ladridos',
              effect: { valentia: 1 },
              reply: [
                { who: 'Chuleta', mood: 'valiente', text: '¡Don Bigotes! ¡Le desafío a un duelo de ladridos! El que aguante más tiempo sin parpadear, gana.' },
                { who: 'Don Bigotes', text: '¿Un duelo de ladridos con una chihuahua? Esto tengo que verlo.' },
                { text: 'Cojo aire. Y ladro. Ladro como si anunciara la llegada de la cena. Ladro como si el cartero llamara a la puerta. Ladro con el alma.' },
                { text: 'Don Bigotes aguanta tres segundos. Al cuarto le tiemblan los bigotes. Al quinto se rinde y se tapa los oídos con las patas.' },
                { who: 'Don Bigotes', text: '¡Basta, basta! Está bien, enana. Toma tu listón. Pero que conste que he perdido por falta de costumbre, no por miedo.' },
                { mood: 'feliz', text: 'Doña Croqueta se ata el listón con un suspiro de alivio y me da un beso en la frente. «Para ti, criatura», me dice.' }
              ]
            },
            {
              text: 'Compartir mi tortilla con Don Bigotes',
              effect: { ternura: 1 },
              flag: 'bigotesAmigo',
              reply: [
                { mood: 'astuta', text: 'Miro mi trozo de tortilla. Miro a Don Bigotes. Miro mi trozo de tortilla otra vez. Esto se llama sacrificio.' },
                { who: 'Chuleta', mood: 'tierna', text: '¿Tiene hambre, señor emperador? Es de las de Luis. Están buenísimas.' },
                { who: 'Don Bigotes', text: '¿Me ofreces... tu propia tortilla? ¿A mí, al emperador del parque?' },
                { text: 'Don Bigotes se incorpora con toda la dignidad de la que es capaz, que no es mucha. Coge la mitad del trozo con un cuidado enorme y la saborea con los ojos cerrados.' },
                { who: 'Don Bigotes', text: 'Está... está buenísima. Nadie había compartido nunca nada conmigo, ¿sabes? Todos huyen cuando me ven. Toma tu listón. Y cuando ganes el hueso, lo celebramos juntos: se llamará la Alianza del Parque.' },
                { mood: 'feliz', text: 'Doña Croqueta recupera su listón y me mira como si acabara de inventar la croqueta.' }
              ]
            },
            {
              text: 'Recuperar el listón con un plan sigiloso',
              effect: { astucia: 1 },
              reply: [
                { mood: 'astuta', text: 'Me agacho. Me pego al césped. Soy negra, el césped está lleno de sombras y Don Bigotes tiene sueño. Soy, literalmente, invisible.' },
                { text: 'Avanzo despacito. Un paso. Otro paso. Cojo el listón con los dientes y lo cambio por una patata frita que se le cayó a alguien ayer. Negocios.' },
                { mood: 'sorprendida', text: 'Don Bigotes abre un ojo. Yo ya estoy a tres metros. Abre los dos. Yo ya estoy sentada, mirando una mariposa, como si nada.' },
                { who: 'Don Bigotes', text: 'Mmm... ¿Quién ha dejado una patata frita en mi cesta? ...Qué buen gusto. Está bien, perro invisible. Ganas esta ronda.' },
                { mood: 'feliz', text: 'Doña Croqueta se pone su listón y me guiña un ojo. «Has sido como un ratoncito. Un ratoncito con capa».' }
              ]
            }
          ],
          outro: [
            { text: 'Un altavoz anuncia que el concurso está a punto de empezar. Veo a Luis subido al escenario, con un micrófono y una sonrisa de oreja a oreja.' },
            { mood: 'valiente', text: 'Es la hora. Aprieto bien el nudo de mi capa. Una chihuahua valiente no se pone nerviosa. Una chihuahua valiente... bueno, igual un poquito sí.' }
          ],
          next: 'escenario'
        }
      },

      /* ================= CAPÍTULO 4 ================= */
      escenario: {
        chapter: 4,
        title: 'La Pasarela del Valor',
        bg: 'bg-escenario.webp',
        lines: [
          { mood: 'sorprendida', text: 'El parque entero está delante del escenario. Hay más gente que en el mercado de los domingos: un perro salchicha con pajarita, un bulldog con cara de pocos amigos y una cobaya en brazos de su dueña.' },
          { text: 'La cobaya no sé yo si compite o simplemente pasaba por ahí. Yo, desde luego, vengo a por todas.' },
          { who: 'Luis', text: '¡Señoras, señores, perros, gatos y demás fauna del barrio! ¡Empieza el concurso a la Chihuahua Más Valiente! Y para abrir la fiesta, el pregón de nuestra reina del año pasado... ¡Doña Croqueta!' },
          { text: 'Todo el mundo aplaude. Pero Doña Croqueta, ahí al lado de la pasarela, se ha quedado blanca. Bueno, más bien beige. Le tiemblan las patitas y se abanica con su propio listón.' },
          { who: 'Doña Croqueta', text: 'Ay, ay, ay... Nunca he hablado delante de tanta gente. ¿Y si me quedo sin voz? ¿Y si se me olvida el discurso? ¿Y si me da por estornudar en mitad de una frase?' },
          { text: 'Doña Croqueta tiene que subir esa pasarela. Y yo también. Las dos estamos en el mismo aprieto: una pasarela, un montón de gente mirando y unas patitas que no siempre obedecen.' }
        ],
        choice: {
          prompt: '¿Qué hace Chuleta?',
          options: [
            {
              text: 'Subir la primera y demostrar de lo que soy capaz',
              effect: { valentia: 1 },
              reply: [
                { mood: 'valiente', text: 'Subo la pasarela con la cabeza bien alta y la capa al viento. Llego al centro del escenario, me paro en seco y suelto mi ladrido más heroico: ¡Guau! ¡Guau, guau, GUAU!' },
                { text: 'El público se queda callado un segundo. Luego estalla en aplausos, silbidos y alguna que otra lagrimita. El perro salchicha se desmaya de la emoción. Bueno, se sienta.' },
                { mood: 'feliz', text: 'Y entonces, al verme ahí arriba tan tranquila, Doña Croqueta levanta la cabeza, se ata bien el listón y sube la pasarela ella sola. Le tiembla un poco la voz, pero termina su pregón y el parque entero se pone en pie.' },
                { who: 'Doña Croqueta', text: '¿Lo has visto, criatura? ¡Si tú has podido con esto, yo también!' }
              ]
            },
            {
              text: 'Acompañar a Doña Croqueta a dar su pregón',
              effect: { ternura: 1 },
              reply: [
                { mood: 'tierna', text: 'Le doy un empujoncito suave con el morro y empiezo a subir la pasarela a su lado. Paso a paso. A su ritmo.' },
                { who: 'Chuleta', mood: 'feliz', text: 'Vamos juntas, Doña Croqueta. Yo ladro al final de cada frase y usted sonríe. Trato hecho.' },
                { text: 'Y funciona. Doña Croqueta habla, yo ladro, el público aplaude. Cuando termina el pregón, hasta el gato del tendero llora. Bueno, bosteza. Pero con mucha emoción.' },
                { mood: 'feliz', text: 'Luego me toca a mí. Con Doña Croqueta aplaudiendo desde el jurado, subo la pasarela y doy mi mejor ladrido. No me tiemblan las patas. Bueno, un poquito. Pero ladro igual.' },
                { who: 'Doña Croqueta', text: '¡Esa es mi campeona! ¡Le doy un diez! ¡Le doy un once!' }
              ]
            },
            {
              text: 'Convertir la pasarela en un número especial',
              effect: { astucia: 1 },
              reply: [
                { mood: 'astuta', text: '¿Valentía? Yo tengo algo mejor: estilo. Subo la pasarela despacio, como una estrella de cine, y al llegar arriba... me giro. La capa roja se abre como una flor.' },
                { who: 'Chuleta', mood: 'feliz', text: '¡Guau! ¡Un hueso para mí... y un hueso para todos!' },
                { text: 'Hago una pirueta. Luego otra. Luego me siento muy digna y me como una galleta imaginaria. El público enloquece. Alguien grita «¡Otra, otra!».' },
                { mood: 'feliz', text: 'Antes de bajar, le dejo mi capa a Doña Croqueta. «Con esto no hay vergüenza que valga». Y tenía razón: da su pregón como una auténtica reina, con la capa roja y la barbilla bien alta.' },
                { who: 'Doña Croqueta', text: '¡Chuleta, criatura, eres un genio! ¡Y esta capa es más suave que mis zapatillas! Toma, que ya me la quito, que no es mía.' }
              ]
            }
          ],
          outro: [
            { text: 'Cuando termina la última finalista, el jurado se retira a deliberar. Bueno, se sienta debajo de un árbol con una limonada. Nosotras esperamos con el corazón en un puño.' },
            { mood: 'sorprendida', text: 'Y entonces Luis coge el micrófono, tose dos veces y el parque entero se calla.' },
            { who: 'Luis', text: '¡El jurado ya ha decidido! Pero antes de dar el veredicto... quiero que todo el barrio sepa lo que ha hecho esta pequeñaja.' }
          ],
          next: 'veredicto'
        }
      },

      /* ================= CAPÍTULO 5 ================= */
      veredicto: {
        chapter: 5,
        title: 'El Hueso de Oro',
        bg: 'bg-escenario.webp',
        lines: [
          { mood: 'sorprendida', text: 'Luis levanta el Hueso de Oro por encima de su cabeza. Es enorme. Es dorado. Es, oficialmente, la cosa más bonita que he visto en mi vida. Y he visto caer una salchicha al suelo.' },
          { who: 'Luis', text: 'El jurado lo tiene claro. La Chihuahua Más Valiente del Parque es... ¡CHULETA!' },
          { mood: 'feliz', text: '¡Guau! ¡GUAU! El parque entero corea mi nombre: «¡Chu-leta! ¡Chu-leta!». Doña Croqueta llora de alegría. Don Bigotes asiente con la cabeza, que en un gato es como recibir tres medallas.' },
          { who: 'Luis', text: 'El premio es tuyo, campeona. Y tú decides qué hacer con él. Que seas tan pequeña no significa que tu premio tenga que serlo.' }
        ],
        choice: {
          prompt: '¿Qué hace Chuleta con el Hueso de Oro?',
          options: [
            {
              text: 'Partirlo y compartirlo con todo el barrio',
              effect: { ternura: 1 },
              ending: 'reina',
              reply: [
                { mood: 'feliz', text: 'Miro el hueso. Miro al perro salchicha, al bulldog, a la cobaya, a Doña Croqueta, a Don Bigotes. Miro a Luis. Y sonrío con toda mi cara de chihuahua.' },
                { who: 'Chuleta', mood: 'feliz', text: '¡A compartir! ¡Un cacho de hueso para cada uno! ¡Que hoy es la fiesta de todos!' },
                { text: 'Luis parte el Hueso de Oro en pedacitos y reparte. A mí me toca el trozo más grande. Con perdón, que para algo es mío.' }
              ]
            },
            {
              text: 'Guardarlo como tesoro y celebrar mi leyenda',
              effect: { astucia: 1 },
              ending: 'leyenda',
              reply: [
                { mood: 'astuta', text: 'Un momento. Un hueso de oro. De oro. ¿Y lo voy a partir? ¿Yo, que tengo mentalidad de empresaria desde que aprendí a abrir la nevera?' },
                { who: 'Chuleta', mood: 'feliz', text: '¡Guau! ¡Que conste en acta: soy una leyenda! ¡Y el hueso se viene a casa, que aquí hay mucho ladrón suelto!' },
                { text: 'Luis se ríe, me coloca bien la capa y me sube al escenario para que todo el barrio me aplauda un ratito más. Un ratito largo.' }
              ]
            },
            {
              text: 'Volver a casa a celebrarlo con Luis',
              effect: { ternura: 1 },
              ending: 'hogar',
              reply: [
                { mood: 'tierna', text: 'Miro a Luis. Miro el Hueso de Oro. Y de repente me acuerdo del sofá, de la manta buena y de mi rincón junto a la nevera.' },
                { who: 'Chuleta', mood: 'feliz', text: '¿Sabes qué, Luis? Que nos vamos a casa. Pero el hueso viene con nosotros, ¿eh? Que no se piense nadie que renuncio al premio.' },
                { text: 'Luis me coge en brazos y le da las gracias al jurado. Doña Croqueta me manda un beso. Don Bigotes finge que no me ve, pero levanta una patita para despedirse.' }
              ]
            }
          ]
        }
      }
    },

    /* ================= FINALES ================= */
    endings: {
      reina: {
        number: 1,
        title: 'La Reina del Barrio',
        subtitle: 'Compartir es la mejor victoria.',
        style: 'Una Chuleta generosa y muy querida.',
        lines: function (state) {
          var L = [];
          L.push({ mood: 'feliz', text: 'Y así, el Hueso de Oro se convirtió en el mayor banquete que ha visto este parque. El perro salchicha se comió la mitad de su trozo de un bocado. El bulldog sonrió. Sí, en serio. Hasta la cobaya probó un trocito.' });
          if (state.flags.bigotesAmigo) {
            L.push({ who: 'Don Bigotes', text: 'Esto... ha sido idea tuya, ¿verdad, enana? Pues queda inaugurada la Alianza del Parque. Y que conste que comparto por voluntad propia, no porque me lo hayas pedido con esos ojitos.' });
            L.push({ text: 'Don Bigotes se come su trozo con las patas delanteras, como un caballero. Le queda grasa en los bigotes. Le queda bien.' });
          } else {
            L.push({ text: 'Don Bigotes se acerca, muy digno, y me da un trocito del suyo. «Los emperadores también saben compartir», dice. Luego se sienta a mi lado y se queda. Creo que hemos hecho las paces.' });
          }
          L.push({ mood: 'feliz', text: 'Luis me corona con una corona de cartulina que ha hecho él mismo. Doña Croqueta da vueltas a mi alrededor haciéndose fotos con todo el mundo.' });
          L.push({ who: 'Chuleta', mood: 'feliz', text: '¡Guau!' });
          L.push({ text: 'Que significa: gracias, gracias, ya lo sé, soy increíble, pero dejadme comer.' });
          L.push({ text: 'Esa noche me duermo en el sofá con la corona torcida, la capa roja y la barriga llena. Soy Chuleta. Soy pequeña. Soy negra. Y desde hoy soy, oficialmente, la reina de este barrio.' });
          L.push({ text: cierre(state) });
          return L;
        }
      },

      leyenda: {
        number: 2,
        title: 'La Leyenda del Parque',
        subtitle: 'Con estilo, capa y un buen mánager.',
        style: 'Una Chuleta con mucha labia y mejor plan.',
        lines: function (state) {
          var L = [];
          L.push({ mood: 'astuta', text: 'Aquella noche, el Hueso de Oro durmió en mi cama, sobre la manta buena. Yo también. Bueno, yo primero, que para algo es mío.' });
          L.push({ text: 'Al día siguiente, Don Bigotes se presentó en casa con una corbata y una carpeta. Se ha nombrado a sí mismo mi mánager. Dice que una campeona de mi talla no puede ir por ahí sin representante.' });
          L.push({ who: 'Don Bigotes', text: 'Firme aquí, señorita. Un hueso de oro, una capa roja y una leyenda como usted merecen un club de fans. Yo me encargo de los contratos y de espantar a los mirones.' });
          L.push({ text: 'Doña Croqueta se ha nombrado presidenta del club de fans. Tiene ya cuarenta socias y un grupo de mensajes que no para de sonar.' });
          if (state.flags.bigotesAmigo) {
            L.push({ text: 'Y sí, la Alianza del Parque sigue en pie. Don Bigotes dice que es «lo mejor que le ha pasado a este barrio después de las siestas».' });
          } else {
            L.push({ text: 'Don Bigotes y yo seguimos sin ser exactamente amigos. Él dice que es «respeto profesional». Yo digo que vale, pero que se dé prisa en firmarme algo.' });
          }
          L.push({ mood: 'feliz', text: 'Yo, mientras tanto, hago lo único que se me da mejor que ganar: sentarme en el escenario con mi Hueso de Oro y dejar que todo el barrio me aplauda. Y les dejo darle un mordisco. Uno pequeño. Vale, dos.' });
          L.push({ who: 'Chuleta', mood: 'feliz', text: '¡Guau, guau!' });
          L.push({ text: 'Traducción: «Sin comentarios. Hablen con mi mánager».' });
          L.push({ text: 'Porque soy Chuleta. Soy pequeña. Soy negra. Y desde hoy soy, oficialmente, una leyenda del parque.' });
          L.push({ text: cierre(state) });
          return L;
        }
      },

      hogar: {
        number: 3,
        title: 'La Guardiana del Hogar',
        subtitle: 'El mejor premio ya estaba en casa.',
        style: 'Una Chuleta tierna y muy casera.',
        lines: function (state) {
          var L = [];
          L.push({ mood: 'tierna', text: 'Recojo mi Hueso de Oro con mucho cuidado y me voy a casa con Luis. El parque se queda con la fiesta. Nosotros tenemos algo mejor: el sofá.' });
          L.push({ text: 'Luis parte el hueso en dos y me da la mitad más grande. Nos lo comemos sentados en el suelo, viendo la tele, con mi capa roja puesta, porque las reinas también ven la tele.' });
          L.push({ who: 'Luis', text: '¿Sabes qué, Chuleta? El jurado ha acertado de pleno. No hay nadie más valiente que tú. Pero lo que más me gusta de ti no es lo valiente que eres.' });
          L.push({ who: 'Chuleta', mood: 'sorprendida', text: '¿No? ¿Y qué es?' });
          L.push({ who: 'Luis', text: 'Que, gane quien gane, siempre vuelves a casa. Bueno, y que cabes en el bolsillo del pijama.' });
          L.push({ mood: 'feliz', text: 'Me hace una corona con un rollo de cartulina y un poco de cinta de colores. Me queda torcida. Es perfecta.' });
          L.push({ text: 'Al día siguiente vinieron a merendar Doña Croqueta y Don Bigotes. Trajeron galletas y un trozo de tarta. Yo puse el Hueso de Oro. Bueno, lo que quedaba de él.' });
          L.push({ text: 'Porque soy Chuleta. Soy pequeña. Soy negra. Y soy, oficialmente, la guardiana de este hogar. Y de sus migas.' });
          L.push({ text: cierre(state) });
          return L;
        }
      }
    },

    endingOrder: ['reina', 'leyenda', 'hogar'],
    strongest: strongest
  };

  window.CHULETA_STORY = STORY;
})();
