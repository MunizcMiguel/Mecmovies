// Las 17 comunidades autónomas. El id es el código INE, el mismo que usa el mapa.
// Cada costumbre lleva una nota corta que se enseña después de responder.

export const REGIONS = [
  {
    id: '01', name: 'Andalucía',
    plato: ['Gazpacho andaluz', 'Sopa fría de tomate, pimiento, pepino, ajo y aceite de oliva.'],
    fiesta: ['Feria de Abril', 'Sevilla se llena de casetas, sevillanas y trajes de flamenca.'],
    personaje: ['Averroes', 'Filósofo y médico cordobés del siglo XII.'],
    obra: ['La Alhambra', 'Ciudad palatina nazarí de Granada.'],
  },
  {
    id: '02', name: 'Aragón',
    plato: ['Ternasco de Aragón', 'Cordero joven asado, con patatas a lo pobre.'],
    fiesta: ['Fiestas del Pilar', 'Zaragoza, con la Ofrenda de Flores cada 12 de octubre.'],
    personaje: ['Francisco de Goya', 'Pintor nacido en Fuendetodos (Zaragoza) en 1746.'],
    obra: ['Palacio de la Aljafería', 'Palacio islámico del siglo XI en Zaragoza.'],
  },
  {
    id: '03', name: 'Asturias',
    plato: ['Fabada asturiana', 'Fabes guisadas con chorizo, morcilla y lacón.'],
    fiesta: ['Descenso del Sella', 'Carrera de piraguas de Arriondas a Ribadesella, en agosto.'],
    personaje: ['Don Pelayo', 'Vencedor en Covadonga y primer rey de Asturias (siglo VIII).'],
    obra: ['Santa María del Naranco', 'Palacio prerrománico del siglo IX en Oviedo.'],
  },
  {
    id: '04', name: 'Islas Baleares',
    plato: ['Ensaimada', 'Dulce en espiral hecho con manteca de cerdo (saïm).'],
    fiesta: ['Sant Joan de Ciutadella', 'Menorca: caballos y jinetes recorren las calles en junio.'],
    personaje: ['Ramon Llull', 'Filósofo y escritor mallorquín del siglo XIII.'],
    obra: ['Catedral de Palma (La Seu)', 'Catedral gótica junto al mar, en Mallorca.'],
  },
  {
    id: '05', name: 'Canarias',
    plato: ['Papas arrugadas con mojo', 'Papas cocidas en agua muy salada, con salsa de mojo.'],
    fiesta: ['Carnaval de Santa Cruz de Tenerife', 'Uno de los carnavales más multitudinarios del mundo.'],
    personaje: ['Benito Pérez Galdós', 'Novelista nacido en Las Palmas de Gran Canaria en 1843.'],
    obra: ['Jameos del Agua', 'Obra de César Manrique dentro de un tubo volcánico de Lanzarote.'],
  },
  {
    id: '06', name: 'Cantabria',
    plato: ['Cocido montañés', 'Alubias blancas con berza, chorizo, morcilla y tocino.'],
    fiesta: ['Batalla de Flores de Laredo', 'Desfile de carrozas cubiertas de flores, a finales de agosto.'],
    personaje: ['Juan de la Cosa', 'Navegante de Santoña; dibujó el primer mapa con América (1500).'],
    obra: ['Cueva de Altamira', 'Pinturas rupestres paleolíticas, famosas por sus bisontes.'],
  },
  {
    id: '07', name: 'Castilla y León',
    plato: ['Lechazo asado', 'Cordero lechal asado en horno de leña.'],
    fiesta: ['Semana Santa de Valladolid', 'Procesiones con tallas de Gregorio Fernández y Juan de Juni.'],
    personaje: ['Isabel la Católica', 'Reina de Castilla nacida en Madrigal de las Altas Torres (Ávila).'],
    obra: ['Acueducto de Segovia', 'Obra romana de sillares de granito unidos sin argamasa.'],
  },
  {
    id: '08', name: 'Castilla-La Mancha',
    plato: ['Pisto manchego', 'Sofrito de tomate, pimiento, calabacín y cebolla.'],
    fiesta: ['Corpus Christi de Toledo', 'Procesión con la custodia de Arfe por calles engalanadas.'],
    personaje: ['Alfonso X el Sabio', 'Rey nacido en Toledo en 1221; impulsó la Escuela de Traductores.'],
    obra: ['Casas Colgadas de Cuenca', 'Casas asomadas sobre la hoz del río Huécar.'],
  },
  {
    id: '09', name: 'Cataluña',
    plato: ['Pa amb tomàquet', 'Pan untado con tomate, aceite de oliva y sal.'],
    fiesta: ['La Mercè', 'Fiestas mayores de Barcelona, con castells y correfocs.'],
    personaje: ['Wifredo el Velloso', 'Conde de Barcelona del siglo IX, ligado a la leyenda de las cuatro barras.'],
    obra: ['Sagrada Familia', 'Basílica de Antoni Gaudí en Barcelona.'],
  },
  {
    id: '10', name: 'Comunidad Valenciana',
    plato: ['Paella valenciana', 'Arroz con pollo, conejo, garrofó y judía verde.'],
    fiesta: ['Las Fallas', 'Los monumentos de cartón arden la noche de San José, el 19 de marzo.'],
    personaje: ['Joaquín Sorolla', 'Pintor valenciano de la luz y el mar (1863-1923).'],
    obra: ['Ciudad de las Artes y las Ciencias', 'Conjunto de Santiago Calatrava y Félix Candela en Valencia.'],
  },
  {
    id: '11', name: 'Extremadura',
    plato: ['Migas extremeñas', 'Pan desmigado y frito con ajo, pimentón y torreznos.'],
    fiesta: ['Los Empalaos de Valverde de la Vera', 'Penitentes con los brazos atados a un madero, el Jueves Santo.'],
    personaje: ['Hernán Cortés', 'Conquistador nacido en Medellín (Badajoz) en 1485.'],
    obra: ['Teatro romano de Mérida', 'Teatro de Augusta Emerita, sede del Festival de Teatro Clásico.'],
  },
  {
    id: '12', name: 'Galicia',
    plato: ['Pulpo á feira', 'Pulpo cocido con pimentón, aceite y sal, servido en plato de madera.'],
    fiesta: ['Rapa das Bestas', 'En Sabucedo se cortan las crines a los caballos salvajes.'],
    personaje: ['Rosalía de Castro', 'Poeta de «Cantares gallegos» (1863).'],
    obra: ['Catedral de Santiago de Compostela', 'Meta del Camino de Santiago, con el Pórtico de la Gloria.'],
  },
  {
    id: '13', name: 'Comunidad de Madrid',
    plato: ['Cocido madrileño', 'Garbanzos, verduras y carnes servidos en tres vuelcos.'],
    fiesta: ['San Isidro', 'Fiestas del patrón de Madrid en mayo, con chotis y rosquillas.'],
    personaje: ['Lope de Vega', 'Dramaturgo del Siglo de Oro nacido en Madrid en 1562.'],
    obra: ['Monasterio de El Escorial', 'Monasterio y palacio mandado construir por Felipe II.'],
  },
  {
    id: '14', name: 'Región de Murcia',
    plato: ['Zarangollo', 'Revuelto de calabacín, cebolla y huevo.'],
    fiesta: ['Bando de la Huerta', 'Desfile con trajes huertanos el martes después de Semana Santa.'],
    personaje: ['Francisco Salzillo', 'Escultor barroco de imaginería religiosa (1707-1783).'],
    obra: ['Catedral de Murcia', 'Fachada barroca y torre que domina la ciudad.'],
  },
  {
    id: '15', name: 'Navarra',
    plato: ['Pimientos del piquillo', 'Pimientos rojos asados, a menudo rellenos.'],
    fiesta: ['San Fermín', 'Pamplona, con encierros del 7 al 14 de julio.'],
    personaje: ['San Francisco Javier', 'Misionero nacido en el castillo de Javier en 1506; patrón de Navarra.'],
    obra: ['Palacio Real de Olite', 'Castillo-palacio gótico de los reyes de Navarra.'],
  },
  {
    id: '16', name: 'País Vasco',
    plato: ['Bacalao al pil-pil', 'Bacalao en salsa ligada con su gelatina, aceite y ajo.'],
    fiesta: ['Tamborrada de San Sebastián', '24 horas de tambores cada 20 de enero.'],
    personaje: ['Juan Sebastián Elcano', 'Marino de Getaria que completó la primera vuelta al mundo (1522).'],
    obra: ['Museo Guggenheim Bilbao', 'Edificio de titanio de Frank Gehry (1997).'],
  },
  {
    id: '17', name: 'La Rioja',
    plato: ['Patatas a la riojana', 'Guiso de patatas con chorizo y pimentón.'],
    fiesta: ['Batalla del Vino de Haro', 'Cada 29 de junio los participantes se empapan de vino.'],
    personaje: ['Gonzalo de Berceo', 'Primer poeta en castellano de nombre conocido (siglo XIII).'],
    obra: ['Monasterios de Yuso y Suso', 'San Millán de la Cogolla, cuna de las primeras palabras escritas en castellano.'],
  },
];

export const BY_ID = Object.fromEntries(REGIONS.map((r) => [r.id, r]));

// Temáticas que se miden en estadísticas, en el orden en que se muestran.
export const THEMES = [
  { key: 'nombre', label: 'Nombres', chip: 'Nombres', icon: '🗺️' },
  { key: 'bandera', label: 'Banderas', chip: 'Banderas', icon: '🚩' },
  { key: 'plato', label: 'Platos típicos', chip: 'Platos', short: 'Plato típico', card: 'Plato típico', icon: '🍲' },
  { key: 'fiesta', label: 'Fiestas populares', chip: 'Fiestas', short: 'Fiesta popular', card: 'Fiesta', icon: '🎉' },
  { key: 'personaje', label: 'Personajes históricos', chip: 'Personajes', short: 'Personaje histórico', card: 'Personaje', icon: '👤' },
  { key: 'obra', label: 'Construcciones y obras de arte', chip: 'Obras', short: 'Construcción u obra de arte', card: 'Monumento', icon: '🏛️' },
];
export const THEME = Object.fromEntries(THEMES.map((t) => [t.key, t]));
export const CUSTOM_KEYS = ['plato', 'fiesta', 'personaje', 'obra'];
