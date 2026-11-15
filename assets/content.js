/* MecMovies Lab — bilingual chapter content, practice problems and glossary */
'use strict';
const ri = (a, b, s = 1) => a + s * Math.floor(Math.random() * (Math.floor((b - a) / s) + 1));
const N = v => fmt(v, 5);

const CHAPTERS = [
  {
    t: B('Tensión', 'Stress'), s: B('Tensión normal, tangencial y de aplastamiento', 'Normal, shear and bearing stress'),
    lead: B('La tensión mide la intensidad de las fuerzas internas: cuánta fuerza soporta cada unidad de área de una sección.', 'Stress measures the intensity of internal forces: how much force each unit of area of a section carries.'),
    ideas: [
      B('La tensión normal σ actúa perpendicular a la sección; es positiva en tracción y negativa en compresión.', 'Normal stress σ acts perpendicular to the section; it is positive in tension and negative in compression.'),
      B('La tensión tangencial τ actúa en el plano de la sección. En uniones con bulones hay que contar cuántos planos de corte trabajan.', 'Shear stress τ acts in the plane of the section. In pinned connections, count how many shear planes are working.'),
      B('La tensión de aplastamiento es la presión de contacto entre dos piezas, calculada sobre el área proyectada d·t.', 'Bearing stress is the contact pressure between two parts, computed on the projected area d·t.'),
      B('En un plano inclinado de una barra traccionada aparecen a la vez tensión normal y tangencial.', 'On an inclined plane of a bar in tension, normal and shear stress appear together.')
    ],
    f: [['σ = <i>P</i> / <i>A</i>', B('tensión normal media', 'average normal stress')], ['τ = <i>V</i> / <i>A</i><sub>V</sub>', B('tensión tangencial media', 'average shear stress')], ['σ<sub>b</sub> = <i>P</i> / (<i>d</i>·<i>t</i>)', B('aplastamiento', 'bearing')],
    ['σ<sub>n</sub> = σ·cos²θ,&nbsp; τ<sub>nt</sub> = σ·sinθ·cosθ', B('plano inclinado', 'inclined plane')]],
    quiz: {
      gen: () => ({ P: ri(20, 300, 10), d: ri(12, 60, 2) }),
      q: p => B(`Una barra circular de ${p.d} mm de diámetro soporta una tracción de ${p.P} kN. Calcula la tensión normal.`, `A circular bar of ${p.d} mm diameter carries a tensile force of ${p.P} kN. Find the normal stress.`),
      a: p => p.P * 1e3 / (PI * p.d ** 2 / 4), u: 'MPa', sol: p => `σ = P/A = ${p.P}·10³ / (π·${p.d}²/4)`
    }
  },
  {
    t: B('Deformación', 'Strain'), s: B('Deformación normal, angular y térmica', 'Normal, shear and thermal strain'),
    lead: B('La deformación unitaria describe cuánto cambia de tamaño o de forma un sólido, con independencia de sus dimensiones.', 'Strain describes how much a solid changes size or shape, independently of its dimensions.'),
    ideas: [
      B('La deformación normal ε es el alargamiento por unidad de longitud. No tiene unidades; se suele expresar en µε.', 'Normal strain ε is elongation per unit length. It is dimensionless and usually quoted in µε.'),
      B('La deformación angular γ es el cambio del ángulo recto entre dos direcciones, medido en radianes.', 'Shear strain γ is the change in the right angle between two directions, measured in radians.'),
      B('Un cambio de temperatura produce deformación sin tensión, salvo que la dilatación esté impedida.', 'A temperature change produces strain without stress unless the expansion is restrained.')
    ],
    f: [['ε = δ / <i>L</i>', B('deformación normal', 'normal strain')], ['γ ≈ tan γ = <i>u</i> / <i>h</i>', B('deformación angular', 'shear strain')], ['ε<sub>T</sub> = α·Δ<i>T</i>', B('deformación térmica', 'thermal strain')], ['δ<sub>T</sub> = α·Δ<i>T</i>·<i>L</i>', B('alargamiento térmico', 'thermal elongation')]],
    quiz: {
      gen: () => ({ L: ri(200, 1500, 50), d: ri(10, 150, 5) / 100 }),
      q: p => B(`Una barra de ${p.L} mm se alarga ${N(p.d)} mm. Calcula la deformación normal en µε.`, `A ${p.L} mm bar elongates by ${N(p.d)} mm. Find the normal strain in µε.`),
      a: p => p.d / p.L * 1e6, u: 'µε', sol: p => `ε = δ/L = ${N(p.d)} / ${p.L} · 10⁶`
    }
  },
  {
    t: B('Propiedades mecánicas', 'Mechanical properties'), s: B('Ensayo de tracción y ley de Hooke', "Tension test and Hooke's law"),
    lead: B('El ensayo de tracción relaciona tensión y deformación y proporciona las propiedades que usamos para calcular.', 'The tension test relates stress to strain and supplies the properties used in design.'),
    ideas: [
      B('En el tramo elástico la tensión es proporcional a la deformación; la pendiente es el módulo de elasticidad E.', 'In the elastic range stress is proportional to strain; the slope is the modulus of elasticity E.'),
      B('Superado el límite elástico σy, parte de la deformación es permanente. La descarga sigue una recta paralela a la inicial.', 'Beyond the yield strength σy part of the strain is permanent. Unloading follows a line parallel to the initial one.'),
      B('El coeficiente de Poisson ν relaciona la contracción lateral con el alargamiento longitudinal.', "Poisson's ratio ν relates lateral contraction to longitudinal elongation."),
      B('E, G y ν no son independientes en un material isótropo.', 'E, G and ν are not independent in an isotropic material.')
    ],
    f: [['σ = <i>E</i>·ε', B('ley de Hooke', "Hooke's law")], ['τ = <i>G</i>·γ', B('ley de Hooke en cortadura', "Hooke's law in shear")], ['ν = −ε<sub>lat</sub> / ε<sub>long</sub>', B('coeficiente de Poisson', "Poisson's ratio")], ['<i>G</i> = <i>E</i> / 2(1 + ν)', B('relación entre constantes', 'relation between constants')]],
    quiz: {
      gen: () => ({ s: ri(40, 250, 10), E: [70, 105, 200, 210][ri(0, 3)] }),
      q: p => B(`Un material con E = ${p.E} GPa trabaja a ${p.s} MPa en régimen elástico. Calcula su deformación en µε.`, `A material with E = ${p.E} GPa is stressed to ${p.s} MPa in the elastic range. Find its strain in µε.`),
      a: p => p.s / (p.E * 1e3) * 1e6, u: 'µε', sol: p => `ε = σ/E = ${p.s} / ${p.E}·10³ · 10⁶`
    }
  },
  {
    t: B('Conceptos de diseño', 'Design concepts'), s: B('Coeficiente de seguridad, ASD y LRFD', 'Factor of safety, ASD and LRFD'),
    lead: B('Diseñar es garantizar que la resistencia supera a la solicitación con un margen que cubra las incertidumbres.', 'Design means ensuring that strength exceeds demand by a margin that covers the uncertainties.'),
    ideas: [
      B('En tensiones admisibles (ASD) se divide la tensión de fallo por un coeficiente de seguridad único.', 'Allowable stress design (ASD) divides the failure stress by a single factor of safety.'),
      B('En estados límite (LRFD) se mayoran las cargas según su incertidumbre y se minora la resistencia con φ.', 'Load and resistance factor design (LRFD) amplifies each load by its uncertainty and reduces strength by φ.'),
      B('El fallo puede definirse por fluencia, por rotura o por deformación excesiva; hay que decir cuál se usa.', 'Failure may be defined by yielding, by fracture or by excessive deformation; state which one is used.')
    ],
    f: [['CS = σ<sub>fallo</sub> / σ<sub>real</sub>', B('coeficiente de seguridad', 'factor of safety (FS)')], ['σ<sub>adm</sub> = σ<sub>y</sub> / CS', B('tensión admisible', 'allowable stress')], ['φ·<i>R</i><sub>n</sub> ≥ Σ γ<sub>i</sub>·<i>Q</i><sub>i</sub>', B('formato LRFD', 'LRFD format')], ['<i>U</i> = 1,2·<i>D</i> + 1,6·<i>L</i>', B('combinación básica', 'basic combination')]],
    quiz: {
      gen: () => ({ P: ri(20, 200, 10), sy: [235, 275, 355][ri(0, 2)], fs: [1.5, 1.67, 2, 2.5][ri(0, 3)] }),
      q: p => B(`Un tirante circular de acero (σy = ${p.sy} MPa) debe resistir ${p.P} kN con un coeficiente de seguridad de ${N(p.fs)}. Calcula el diámetro mínimo.`, `A circular steel tie rod (σy = ${p.sy} MPa) must carry ${p.P} kN with a factor of safety of ${N(p.fs)}. Find the minimum diameter.`),
      a: p => Math.sqrt(4 * p.P * 1e3 * p.fs / p.sy / PI), u: 'mm', sol: p => `A = P·CS/σy = ${p.P}·10³·${N(p.fs)}/${p.sy};  d = √(4A/π)`
    }
  },
  {
    t: B('Deformación axial', 'Axial deformation'), s: B('Barras escalonadas y sistemas hiperestáticos', 'Stepped bars and indeterminate systems'),
    lead: B('Una barra cargada axialmente se alarga o se acorta. Conocer ese cambio de longitud permite resolver también sistemas hiperestáticos.', 'An axially loaded bar lengthens or shortens. Knowing that change in length also lets us solve statically indeterminate systems.'),
    ideas: [
      B('Si el axil, el área o el material cambian por tramos, el alargamiento total es la suma de los alargamientos de cada tramo.', 'When force, area or material change from segment to segment, the total elongation is the sum of the segment elongations.'),
      B('En problemas hiperestáticos el equilibrio no basta: hay que añadir una ecuación de compatibilidad geométrica.', 'In indeterminate problems equilibrium is not enough: add an equation of geometric compatibility.'),
      B('Una dilatación térmica impedida genera tensiones aunque no haya cargas exteriores.', 'Restrained thermal expansion creates stress even without external loads.')
    ],
    f: [['δ = <i>F</i>·<i>L</i> / (<i>A</i>·<i>E</i>)', B('alargamiento de un tramo', 'elongation of one segment')], ['δ = Σ <i>F</i><sub>i</sub>·<i>L</i><sub>i</sub> / (<i>A</i><sub>i</sub>·<i>E</i><sub>i</sub>)', B('barra por tramos', 'segmented bar')], ['δ = <i>F</i>·<i>L</i>/(<i>A</i>·<i>E</i>) + α·Δ<i>T</i>·<i>L</i>', B('con temperatura', 'with temperature')], ['σ = −<i>E</i>·α·Δ<i>T</i>', B('barra biempotrada calentada', 'heated bar fixed at both ends')]],
    quiz: {
      gen: () => ({ P: ri(20, 150, 10), L: ri(500, 3000, 100), A: ri(200, 1200, 50), E: [70, 200, 210][ri(0, 2)] }),
      q: p => B(`Una barra de ${p.L} mm, área ${p.A} mm² y E = ${p.E} GPa soporta ${p.P} kN de tracción. Calcula su alargamiento.`, `A bar ${p.L} mm long with area ${p.A} mm² and E = ${p.E} GPa carries ${p.P} kN in tension. Find its elongation.`),
      a: p => p.P * 1e3 * p.L / (p.A * p.E * 1e3), u: 'mm', sol: p => `δ = F·L/(A·E) = ${p.P}·10³·${p.L} / (${p.A}·${p.E}·10³)`
    }
  },
  {
    t: B('Torsión', 'Torsion'), s: B('Ejes circulares y transmisión de potencia', 'Circular shafts and power transmission'),
    lead: B('Un momento torsor hace girar unas secciones respecto a otras y genera tensiones tangenciales que crecen con el radio.', 'A torque rotates sections relative to one another and creates shear stresses that grow with radius.'),
    ideas: [
      B('En ejes circulares las secciones permanecen planas y la tensión tangencial varía linealmente desde cero en el centro.', 'In circular shafts sections remain plane and shear stress varies linearly from zero at the centre.'),
      B('El momento polar de inercia J mide la rigidez de la sección frente a torsión.', 'The polar moment of inertia J measures the torsional stiffness of the section.'),
      B('La potencia transmitida es el producto del momento torsor por la velocidad angular.', 'Power transmitted is the product of torque and angular speed.')
    ],
    f: [['τ = <i>T</i>·ρ / <i>J</i>', B('tensión tangencial', 'shear stress')], ['<i>J</i> = π(<i>D</i>⁴ − <i>d</i>⁴) / 32', B('momento polar', 'polar moment')], ['φ = <i>T</i>·<i>L</i> / (<i>G</i>·<i>J</i>)', B('ángulo de torsión', 'angle of twist')], ['<i>P</i> = <i>T</i>·ω = <i>T</i>·2π<i>n</i>/60', B('potencia (n en rpm)', 'power (n in rpm)')]],
    quiz: {
      gen: () => ({ T: ri(100, 2000, 50), d: ri(20, 80, 5) }),
      q: p => B(`Un eje macizo de ${p.d} mm de diámetro transmite un par de ${p.T} N·m. Calcula la tensión tangencial máxima.`, `A solid shaft of ${p.d} mm diameter transmits a torque of ${p.T} N·m. Find the maximum shear stress.`),
      a: p => 16 * p.T * 1e3 / (PI * p.d ** 3), u: 'MPa', sol: p => `τmax = 16·T / (π·d³) = 16·${p.T}·10³ / (π·${p.d}³)`
    }
  },
  {
    t: B('Equilibrio de vigas', 'Equilibrium of beams'), s: B('Diagramas de cortantes y flectores', 'Shear force and bending moment diagrams'),
    lead: B('Los diagramas de esfuerzos muestran cómo varían el cortante V y el momento flector M a lo largo de la viga.', 'Internal force diagrams show how shear force V and bending moment M vary along the beam.'),
    ideas: [
      B('La pendiente del diagrama de cortantes es la carga repartida cambiada de signo; la pendiente del de momentos es el cortante.', 'The slope of the shear diagram is minus the distributed load; the slope of the moment diagram is the shear force.'),
      B('Una carga puntual produce un salto en V; un par aplicado produce un salto en M.', 'A point load causes a jump in V; an applied couple causes a jump in M.'),
      B('El momento es máximo o mínimo donde el cortante se anula o cambia de signo.', 'Moment is a maximum or minimum where the shear force is zero or changes sign.')
    ],
    f: [['d<i>V</i>/d<i>x</i> = −<i>w</i>(<i>x</i>)', B('carga y cortante', 'load and shear')], ['d<i>M</i>/d<i>x</i> = <i>V</i>', B('cortante y momento', 'shear and moment')], ['Δ<i>M</i> = ∫ <i>V</i> d<i>x</i>', B('área del diagrama de cortantes', 'area under the shear diagram')], ['<i>M</i><sub>max</sub> = <i>P</i>·<i>a</i>·<i>b</i> / <i>L</i>', B('biapoyada con carga puntual', 'simply supported, point load')]],
    quiz: {
      gen: () => { const L = ri(4, 10); return { L, a: ri(1, L - 1), P: ri(10, 80, 5) }; },
      q: p => B(`Una viga biapoyada de ${p.L} m tiene una carga puntual de ${p.P} kN a ${p.a} m del apoyo izquierdo. Calcula el momento flector máximo.`, `A simply supported ${p.L} m beam carries a ${p.P} kN point load ${p.a} m from the left support. Find the maximum bending moment.`),
      a: p => p.P * p.a * (p.L - p.a) / p.L, u: 'kN·m', sol: p => `Mmax = P·a·b/L = ${p.P}·${p.a}·${p.L - p.a} / ${p.L}`
    }
  },
  {
    t: B('Flexión', 'Bending'), s: B('Tensiones normales y propiedades de la sección', 'Flexural stress and section properties'),
    lead: B('El momento flector curva la viga: unas fibras se alargan, otras se acortan y entre ellas queda la fibra neutra.', 'Bending moment curves the beam: some fibres stretch, others shorten, and the neutral axis lies between them.'),
    ideas: [
      B('Las secciones permanecen planas, de modo que deformación y tensión varían linealmente con la distancia a la fibra neutra.', 'Sections remain plane, so strain and stress vary linearly with distance from the neutral axis.'),
      B('La fibra neutra pasa por el centro de gravedad de la sección.', 'The neutral axis passes through the centroid of the section.'),
      B('Alejar material de la fibra neutra aumenta mucho el momento de inercia: de ahí la forma de los perfiles en doble T.', 'Moving material away from the neutral axis greatly increases the moment of inertia, hence the shape of I-sections.')
    ],
    f: [['σ = −<i>M</i>·<i>y</i> / <i>I</i>', B('fórmula de la flexión', 'flexure formula')], ['σ<sub>max</sub> = <i>M</i> / <i>S</i>,&nbsp; <i>S</i> = <i>I</i>/<i>c</i>', B('módulo resistente', 'section modulus')], ['<i>I</i> = Σ (<i>I</i><sub>c</sub> + <i>A</i>·<i>d</i>²)', B('teorema de Steiner', 'parallel-axis theorem')], ['<i>I</i> = <i>b</i>·<i>h</i>³ / 12', B('rectángulo', 'rectangle')]],
    quiz: {
      gen: () => ({ b: ri(60, 200, 10), h: ri(150, 400, 10), M: ri(10, 80, 5) }),
      q: p => B(`Una viga rectangular de ${p.b} × ${p.h} mm (ancho × canto) soporta un momento de ${p.M} kN·m. Calcula la tensión normal máxima.`, `A rectangular beam ${p.b} × ${p.h} mm (width × depth) carries a moment of ${p.M} kN·m. Find the maximum normal stress.`),
      a: p => 6 * p.M * 1e6 / (p.b * p.h ** 2), u: 'MPa', sol: p => `σmax = 6·M / (b·h²) = 6·${p.M}·10⁶ / (${p.b}·${p.h}²)`
    }
  },
  {
    t: B('Tensión tangencial en vigas', 'Shear stress in beams'), s: B('Fórmula de Collignon-Jourawski y flujo de cortante', 'The shear formula and shear flow'),
    lead: B('El esfuerzo cortante se reparte en la sección de forma no uniforme, con el máximo cerca de la fibra neutra.', 'Shear force is distributed non-uniformly over the section, peaking near the neutral axis.'),
    ideas: [
      B('Q es el momento estático, respecto a la fibra neutra, del área situada más allá del punto estudiado.', 'Q is the first moment, about the neutral axis, of the area beyond the point considered.'),
      B('En una sección rectangular la distribución es parabólica y el máximo vale 1,5 veces la tensión media.', 'In a rectangular section the distribution is parabolic and the maximum is 1.5 times the average.'),
      B('El flujo de cortante q = V·Q/I indica la fuerza por unidad de longitud que deben transmitir clavos, tornillos o soldaduras.', 'Shear flow q = V·Q/I gives the force per unit length that nails, bolts or welds must transfer.')
    ],
    f: [['τ = <i>V</i>·<i>Q</i> / (<i>I</i>·<i>t</i>)', B('tensión tangencial', 'shear stress')], ['<i>Q</i> = <i>A</i>′·<i>ȳ</i>′', B('momento estático', 'first moment of area')], ['τ<sub>max</sub> = 3<i>V</i> / 2<i>A</i>', B('sección rectangular', 'rectangular section')], ['<i>q</i> = <i>V</i>·<i>Q</i> / <i>I</i>', B('flujo de cortante', 'shear flow')]],
    quiz: {
      gen: () => ({ b: ri(60, 200, 10), h: ri(150, 400, 10), V: ri(20, 200, 10) }),
      q: p => B(`Una viga rectangular de ${p.b} × ${p.h} mm soporta un cortante de ${p.V} kN. Calcula la tensión tangencial máxima.`, `A rectangular beam ${p.b} × ${p.h} mm carries a shear force of ${p.V} kN. Find the maximum shear stress.`),
      a: p => 1.5 * p.V * 1e3 / (p.b * p.h), u: 'MPa', sol: p => `τmax = 3·V / (2·b·h) = 3·${p.V}·10³ / (2·${p.b}·${p.h})`
    }
  },
  {
    t: B('Deformación de vigas', 'Beam deflections'), s: B('Elástica, flecha y giro', 'Elastic curve, deflection and slope'),
    lead: B('La elástica es la forma que adopta el eje de la viga al cargarla. Limitar la flecha suele condicionar el dimensionado.', 'The elastic curve is the shape the beam axis takes under load. Limiting deflection often governs the design.'),
    ideas: [
      B('La curvatura en cada punto es proporcional al momento flector e inversamente proporcional a la rigidez EI.', 'Curvature at each point is proportional to bending moment and inversely proportional to the stiffness EI.'),
      B('Integrando dos veces la ecuación de la elástica y aplicando las condiciones de contorno se obtienen giro y flecha.', 'Integrating the elastic curve equation twice and applying boundary conditions gives slope and deflection.'),
      B('En régimen elástico lineal las flechas de varias cargas se pueden sumar: principio de superposición.', 'In the linear elastic range the deflections due to several loads can be added: the principle of superposition.')
    ],
    f: [['<i>E</i>·<i>I</i>·<i>v</i>″ = <i>M</i>(<i>x</i>)', B('ecuación de la elástica', 'elastic curve equation')], ['δ = 5<i>w</i><i>L</i>⁴ / (384·<i>E</i>·<i>I</i>)', B('biapoyada, carga uniforme', 'simply supported, uniform load')], ['δ = <i>P</i><i>L</i>³ / (48·<i>E</i>·<i>I</i>)', B('biapoyada, carga centrada', 'simply supported, midspan load')], ['δ = <i>P</i><i>L</i>³ / (3·<i>E</i>·<i>I</i>)', B('ménsula, carga en el extremo', 'cantilever, tip load')]],
    quiz: {
      gen: () => ({ L: ri(3, 8), w: ri(5, 30), EI: ri(10, 60, 5) * 1000 }),
      q: p => B(`Una viga biapoyada de ${p.L} m con EI = ${N(p.EI)} kN·m² soporta ${p.w} kN/m en toda su luz. Calcula la flecha máxima en mm.`, `A simply supported ${p.L} m beam with EI = ${N(p.EI)} kN·m² carries ${p.w} kN/m over its full span. Find the maximum deflection in mm.`),
      a: p => 5 * p.w * p.L ** 4 / (384 * p.EI) * 1e3, u: 'mm', sol: p => `δ = 5·w·L⁴ / (384·EI) = 5·${p.w}·${p.L}⁴ / (384·${p.EI}) m`
    }
  },
  {
    t: B('Vigas hiperestáticas', 'Statically indeterminate beams'), s: B('Compatibilidad y superposición', 'Compatibility and superposition'),
    lead: B('Cuando hay más reacciones que ecuaciones de equilibrio, las deformaciones aportan las ecuaciones que faltan.', 'When there are more reactions than equilibrium equations, deformations supply the missing ones.'),
    ideas: [
      B('Se elige una reacción redundante, se retira y se impone que el desplazamiento en ese punto sea el real (normalmente cero).', 'Choose a redundant reaction, remove it, and require the displacement at that point to equal the real one (usually zero).'),
      B('Las vigas hiperestáticas son más rígidas y reparten mejor los momentos, pero son sensibles a asientos de apoyo.', 'Indeterminate beams are stiffer and spread moments better, but they are sensitive to support settlement.'),
      B('Las reacciones dependen de la rigidez relativa de los tramos, no solo de la geometría.', 'Reactions depend on the relative stiffness of the spans, not only on geometry.')
    ],
    f: [['<i>R</i><sub>B</sub> = 3<i>w</i><i>L</i> / 8', B('empotrada-apoyada, carga uniforme', 'propped cantilever, uniform load')], ['<i>M</i><sub>A</sub> = −<i>w</i><i>L</i>² / 8', B('momento de empotramiento', 'fixed-end moment')], ['<i>M</i><sub>A</sub> = <i>M</i><sub>B</sub> = −<i>w</i><i>L</i>² / 12', B('biempotrada, carga uniforme', 'fixed-fixed, uniform load')], ['δ = <i>w</i><i>L</i>⁴ / (384·<i>E</i>·<i>I</i>)', B('flecha de la biempotrada', 'fixed-fixed deflection')]],
    quiz: {
      gen: () => ({ L: ri(3, 9), w: ri(5, 40) }),
      q: p => B(`Una viga de ${p.L} m empotrada en un extremo y apoyada en el otro soporta ${p.w} kN/m en toda su longitud. Calcula la reacción en el apoyo móvil.`, `A ${p.L} m beam fixed at one end and simply supported at the other carries ${p.w} kN/m along its length. Find the reaction at the roller.`),
      a: p => 3 * p.w * p.L / 8, u: 'kN', sol: p => `R = 3·w·L/8 = 3·${p.w}·${p.L} / 8`
    }
  },
  {
    t: B('Transformación de tensiones', 'Stress transformations'), s: B('Tensiones principales y círculo de Mohr', "Principal stresses and Mohr's circle"),
    lead: B('Las tensiones en un punto dependen de la orientación del plano que se mire. El círculo de Mohr las reúne todas en un dibujo.', "Stresses at a point depend on the orientation of the plane considered. Mohr's circle gathers them all in one picture."),
    ideas: [
      B('Las tensiones principales son los valores máximo y mínimo de la tensión normal; actúan en planos sin tensión tangencial.', 'Principal stresses are the largest and smallest normal stresses; they act on planes free of shear stress.'),
      B('La tensión tangencial máxima en el plano aparece a 45° de las direcciones principales y es el radio del círculo.', 'The maximum in-plane shear stress occurs at 45° to the principal directions and equals the radius of the circle.'),
      B('La suma σx + σy no cambia al girar el elemento: es un invariante.', 'The sum σx + σy does not change as the element rotates: it is an invariant.')
    ],
    f: [['σ<sub>1,2</sub> = (σ<sub>x</sub>+σ<sub>y</sub>)/2 ± <i>R</i>', B('tensiones principales', 'principal stresses')], ['<i>R</i> = √[((σ<sub>x</sub>−σ<sub>y</sub>)/2)² + τ<sub>xy</sub>²]', B('radio = τ máx en el plano', 'radius = in-plane τ max')], ['tan 2θ<sub>p</sub> = 2τ<sub>xy</sub> / (σ<sub>x</sub>−σ<sub>y</sub>)', B('direcciones principales', 'principal directions')],
    ['σ<sub>n</sub> = σ<sub>med</sub> + ½(σ<sub>x</sub>−σ<sub>y</sub>)cos 2θ + τ<sub>xy</sub> sin 2θ', B('tensión en un plano girado', 'stress on a rotated plane')]],
    quiz: {
      gen: () => ({ sx: ri(-100, 150, 10), sy: ri(-100, 100, 10), t: ri(10, 80, 5) }),
      q: p => B(`En un punto σx = ${p.sx} MPa, σy = ${p.sy} MPa y τxy = ${p.t} MPa. Calcula la tensión principal mayor σ1.`, `At a point σx = ${p.sx} MPa, σy = ${p.sy} MPa and τxy = ${p.t} MPa. Find the larger principal stress σ1.`),
      a: p => (p.sx + p.sy) / 2 + Math.hypot((p.sx - p.sy) / 2, p.t), u: 'MPa', sol: p => `σ1 = (${p.sx} + ${p.sy})/2 + √[((${p.sx} − ${p.sy})/2)² + ${p.t}²]`
    }
  },
  {
    t: B('Transformación de deformaciones', 'Strain transformations'), s: B('Rosetas y ley de Hooke generalizada', "Rosettes and generalised Hooke's law"),
    lead: B('Las deformaciones se transforman igual que las tensiones. Las rosetas de galgas permiten medirlas y deducir el estado tensional.', 'Strains transform just as stresses do. Strain-gauge rosettes measure them so the stress state can be deduced.'),
    ideas: [
      B('Una galga solo mide deformación normal en su dirección; hacen falta tres para conocer εx, εy y γxy.', 'A gauge measures only normal strain along its own direction; three are needed to find εx, εy and γxy.'),
      B('En el círculo de Mohr de deformaciones el eje vertical representa γ/2, no γ.', "On Mohr's circle for strain the vertical axis is γ/2, not γ."),
      B('En tensión plana σz = 0, pero εz no es nula por el efecto Poisson.', "In plane stress σz = 0, yet εz is not zero because of the Poisson effect.")
    ],
    f: [['ε<sub>n</sub> = ε<sub>x</sub>cos²θ + ε<sub>y</sub>sin²θ + γ<sub>xy</sub> sinθ cosθ', B('deformación en la dirección θ', 'strain in direction θ')], ['γ<sub>xy</sub> = 2ε<sub>b</sub> − ε<sub>a</sub> − ε<sub>c</sub>', B('roseta 0°-45°-90°', '0°-45°-90° rosette')],
    ['σ<sub>x</sub> = <i>E</i>(ε<sub>x</sub> + ν·ε<sub>y</sub>) / (1 − ν²)', B('Hooke en tensión plana', 'Hooke, plane stress')], ['ε<sub>z</sub> = −ν(ε<sub>x</sub> + ε<sub>y</sub>) / (1 − ν)', B('deformación fuera del plano', 'out-of-plane strain')]],
    quiz: {
      gen: () => ({ a: ri(-500, 800, 20), b: ri(-500, 800, 20), c: ri(-500, 800, 20) }),
      q: p => B(`Una roseta 0°-45°-90° mide εa = ${p.a} µε, εb = ${p.b} µε y εc = ${p.c} µε. Calcula γxy en µrad.`, `A 0°-45°-90° rosette reads εa = ${p.a} µε, εb = ${p.b} µε and εc = ${p.c} µε. Find γxy in µrad.`),
      a: p => 2 * p.b - p.a - p.c, u: 'µrad', sol: p => `γxy = 2·εb − εa − εc = 2·(${p.b}) − (${p.a}) − (${p.c})`
    }
  },
  {
    t: B('Depósitos a presión', 'Pressure vessels'), s: B('Depósitos de pared delgada', 'Thin-walled vessels'),
    lead: B('En un depósito de pared delgada la presión interior se resiste con tensiones de membrana uniformes en el espesor.', 'In a thin-walled vessel internal pressure is resisted by membrane stresses that are uniform through the wall.'),
    ideas: [
      B('En un cilindro la tensión circunferencial es el doble de la longitudinal: por eso las tuberías revientan a lo largo.', 'In a cylinder the hoop stress is twice the longitudinal stress, which is why pipes burst lengthwise.'),
      B('Una esfera soporta la misma presión con la mitad de tensión que un cilindro de igual radio y espesor.', 'A sphere carries the same pressure with half the stress of a cylinder of equal radius and thickness.'),
      B('La hipótesis de pared delgada se acepta cuando el radio es al menos diez veces el espesor.', 'The thin-wall assumption is accepted when the radius is at least ten times the thickness.')
    ],
    f: [['σ<sub>circ</sub> = <i>p</i>·<i>r</i> / <i>t</i>', B('cilindro, circunferencial', 'cylinder, hoop')], ['σ<sub>long</sub> = <i>p</i>·<i>r</i> / 2<i>t</i>', B('cilindro, longitudinal', 'cylinder, longitudinal')], ['σ = <i>p</i>·<i>r</i> / 2<i>t</i>', B('esfera', 'sphere')], ['τ<sub>max</sub> = σ<sub>circ</sub> / 2', B('τ máx absoluta, cara exterior', 'absolute τ max, outer face')]],
    quiz: {
      gen: () => ({ p: ri(5, 40) / 10, d: ri(400, 2400, 100), t: ri(6, 24, 2) }),
      q: p => B(`Un depósito cilíndrico de ${p.d} mm de diámetro interior y ${p.t} mm de espesor trabaja a ${N(p.p)} MPa. Calcula la tensión circunferencial.`, `A cylindrical vessel with ${p.d} mm inner diameter and ${p.t} mm wall operates at ${N(p.p)} MPa. Find the hoop stress.`),
      a: p => p.p * p.d / 2 / p.t, u: 'MPa', sol: p => `σ = p·r/t = ${N(p.p)}·${p.d / 2} / ${p.t}`
    }
  },
  {
    t: B('Cargas combinadas', 'Combined loads'), s: B('Superposición y criterios de fallo', 'Superposition and failure theories'),
    lead: B('Las piezas reales suelen trabajar a la vez a axil, flexión, cortante y torsión. Se superponen las tensiones y se aplica un criterio de fallo.', 'Real parts usually carry axial force, bending, shear and torsion at once. Superpose the stresses and apply a failure theory.'),
    ideas: [
      B('Se calculan por separado las tensiones de cada esfuerzo en el punto crítico y se suman las del mismo tipo y dirección.', 'Compute the stress from each internal force at the critical point separately, then add those of the same type and direction.'),
      B('Para materiales dúctiles se usan los criterios de Tresca (tensión tangencial máxima) y von Mises (energía de distorsión).', 'For ductile materials use the Tresca (maximum shear stress) and von Mises (distortion energy) theories.'),
      B('Para materiales frágiles el fallo lo gobierna la tensión principal máxima o el criterio de Mohr.', "For brittle materials failure is governed by the maximum principal stress or by Mohr's criterion.")
    ],
    f: [['σ = <i>P</i>/<i>A</i> ± <i>M</i>·<i>c</i>/<i>I</i>', B('axil más flexión', 'axial plus bending')], ['σ<sub>VM</sub> = √(σ² + 3τ²)', B('von Mises (σ y τ)', 'von Mises (σ and τ)')], ['σ<sub>VM</sub> = √(σ<sub>1</sub>² − σ<sub>1</sub>σ<sub>2</sub> + σ<sub>2</sub>²)', B('von Mises, tensión plana', 'von Mises, plane stress')], ['σ<sub>T</sub> = √(σ² + 4τ²)', B('Tresca (σ y τ)', 'Tresca (σ and τ)')]],
    quiz: {
      gen: () => ({ s: ri(40, 200, 10), t: ri(20, 100, 5) }),
      q: p => B(`En el punto crítico de un eje actúan σ = ${p.s} MPa y τ = ${p.t} MPa. Calcula la tensión equivalente de von Mises.`, `At the critical point of a shaft σ = ${p.s} MPa and τ = ${p.t} MPa act. Find the von Mises equivalent stress.`),
      a: p => Math.sqrt(p.s ** 2 + 3 * p.t ** 2), u: 'MPa', sol: p => `σVM = √(σ² + 3·τ²) = √(${p.s}² + 3·${p.t}²)`
    }
  },
  {
    t: B('Pilares', 'Columns'), s: B('Pandeo y carga crítica de Euler', 'Buckling and the Euler critical load'),
    lead: B('Una pieza comprimida y esbelta puede fallar por inestabilidad mucho antes de agotar la resistencia del material.', 'A slender member in compression can fail by instability long before the material strength is reached.'),
    ideas: [
      B('La carga crítica depende de la rigidez EI y de la longitud, no de la resistencia del material.', 'The critical load depends on the stiffness EI and on the length, not on material strength.'),
      B('Las condiciones de apoyo se recogen en el coeficiente K, que convierte la longitud real en longitud de pandeo.', 'End conditions are captured by the factor K, which converts the real length into an effective length.'),
      B('El pandeo ocurre respecto al eje con mayor esbeltez K·L/r.', 'Buckling occurs about the axis with the largest slenderness ratio K·L/r.')
    ],
    f: [['<i>P</i><sub>cr</sub> = π²·<i>E</i>·<i>I</i> / (<i>K</i>·<i>L</i>)²', B('carga crítica de Euler', 'Euler critical load')], ['σ<sub>cr</sub> = π²·<i>E</i> / (<i>K</i>·<i>L</i>/<i>r</i>)²', B('tensión crítica', 'critical stress')], ['<i>r</i> = √(<i>I</i>/<i>A</i>)', B('radio de giro', 'radius of gyration')], ['<i>K</i> = 1 · 0,7 · 0,5 · 2', B('art.-art. · emp.-art. · biemp. · emp.-libre', 'pin-pin · fix-pin · fix-fix · fix-free')]],
    quiz: {
      gen: () => ({ L: ri(2, 6), I: ri(50, 900, 10), E: [70, 200, 210][ri(0, 2)] }),
      q: p => B(`Un pilar biarticulado de ${p.L} m tiene I = ${p.I}·10⁴ mm⁴ y E = ${p.E} GPa. Calcula la carga crítica de Euler.`, `A pin-ended ${p.L} m column has I = ${p.I}·10⁴ mm⁴ and E = ${p.E} GPa. Find the Euler critical load.`),
      a: p => PI ** 2 * p.E * 1e3 * p.I * 1e4 / (p.L * 1e3) ** 2 / 1e3, u: 'kN', sol: p => `Pcr = π²·E·I / L² = π²·${p.E}·10³·${p.I}·10⁴ / (${p.L}·10³)² N`
    }
  }
];

const GLOSSARY = [
  ['tensión normal', 'normal stress', 1], ['tensión tangencial (cortante)', 'shear stress', 1], ['tensión de aplastamiento', 'bearing stress', 1], ['bulón, pasador', 'pin', 1],
  ['deformación unitaria', 'strain', 2], ['deformación angular', 'shear strain', 2], ['alargamiento', 'elongation', 2], ['dilatación térmica', 'thermal expansion', 2],
  ['módulo de elasticidad', 'modulus of elasticity', 3], ['coeficiente de Poisson', "Poisson's ratio", 3], ['límite elástico', 'yield strength', 3], ['resistencia última', 'ultimate strength', 3], ['estricción', 'necking', 3], ['endurecimiento por deformación', 'strain hardening', 3],
  ['coeficiente de seguridad', 'factor of safety', 4], ['tensión admisible', 'allowable stress', 4], ['carga permanente', 'dead load', 4], ['carga variable (sobrecarga)', 'live load', 4],
  ['esfuerzo axil', 'axial force', 5], ['hiperestático', 'statically indeterminate', 5], ['compatibilidad', 'compatibility', 5],
  ['momento torsor', 'torque', 6], ['momento polar de inercia', 'polar moment of inertia', 6], ['ángulo de torsión', 'angle of twist', 6], ['eje, árbol', 'shaft', 6],
  ['esfuerzo cortante', 'shear force', 7], ['momento flector', 'bending moment', 7], ['viga biapoyada', 'simply supported beam', 7], ['ménsula, voladizo', 'cantilever', 7], ['empotramiento', 'fixed support', 7], ['apoyo articulado', 'pin support', 7], ['apoyo móvil (carro)', 'roller support', 7], ['carga repartida', 'distributed load', 7],
  ['fibra neutra', 'neutral axis', 8], ['centro de gravedad', 'centroid', 8], ['momento de inercia', 'moment of inertia (second moment of area)', 8], ['módulo resistente', 'section modulus', 8], ['canto', 'depth (of a beam)', 8], ['ala · alma', 'flange · web', 8],
  ['momento estático', 'first moment of area', 9], ['flujo de cortante', 'shear flow', 9],
  ['flecha', 'deflection', 10], ['giro', 'slope (rotation)', 10], ['elástica', 'elastic curve', 10], ['superposición', 'superposition', 10],
  ['reacción redundante', 'redundant reaction', 11], ['viga continua', 'continuous beam', 11], ['asiento de apoyo', 'support settlement', 11],
  ['tensiones principales', 'principal stresses', 12], ['círculo de Mohr', "Mohr's circle", 12], ['tensión plana', 'plane stress', 12],
  ['galga extensométrica', 'strain gauge', 13], ['roseta', 'strain rosette', 13],
  ['depósito a presión', 'pressure vessel', 14], ['tensión circunferencial', 'hoop stress', 14], ['pared delgada', 'thin wall', 14],
  ['criterio de fallo', 'failure theory', 15], ['tensión equivalente de von Mises', 'von Mises equivalent stress', 15], ['fluencia', 'yielding', 15],
  ['pandeo', 'buckling', 16], ['esbeltez', 'slenderness ratio', 16], ['carga crítica', 'critical load', 16], ['radio de giro', 'radius of gyration', 16], ['longitud de pandeo', 'effective length', 16], ['pilar', 'column', 16]
];
