// Vídeos técnicos. Cada bloco entre { } é uma aula. Para publicar, copie o modelo abaixo para dentro de [ ], preencha e salve (Commit changes): o site se refaz em poucos minutos.
// Só 'youtube', 'data', 'tema', 'titulo' e 'caso' são obrigatórios. Os campos com _en são a versão em inglês; sem eles, a página em inglês mostra o texto em português.
//
// {
//   youtube: 'https://youtu.be/XXXXXXXXXXX',      link do vídeo, público ou não listado
//   data: '2027-01-15',                           ano-mês-dia
//   tema: 'solid-state',                          veja a lista abaixo
//   duracao: '18 min',
//   formato: '9:16',                              só para vídeo vertical: largura:altura (links de Shorts já entram como 9:16)
//   titulo: 'Título da aula', titulo_en: '',
//   caso: 'Resumo do estudo de caso. Deixe uma linha em branco para separar parágrafos.', caso_en: '',
//   pontos: ['Primeiro ponto principal', 'Segundo ponto principal'], pontos_en: [],
//   materiais: [['Nome do artigo ou PDF', 'https://endereco']],
// },
//
// Temas: industry, development, research, technology, solid-state, apis, excipients, analytical, regulatory, patents, innovation, quality-control, manufacturing
export default [
{
  youtube: 'https://youtube.com/shorts/zbXa_rZA8j8',
  data: '2026-12-24',
  tema: 'excipients',
  duracao: '1 min',
  formato: '4:5',
  titulo: 'Lubrificantes em comprimidos: quanto é preciso para lubrificar?', titulo_en: 'Tablet lubricants: how much is enough?',
  caso: `O estearato de magnésio (MgSt) lubrifica muito bem, mas pode reduzir a resistência do comprimido e atrasar a desintegração e a dissolução. O vídeo mostra esse efeito e compara o MgSt com alternativas mais hidrofílicas.

O gráfico usa comprimidos com manitol, todos a cerca de 255 MPa, e considera boa a lubrificação com força de ejeção abaixo de 600 N. Com 1%, o MgSt ficou em cerca de 380 N e o estearil fumarato de sódio (SSF) em cerca de 360 N. Os poloxâmeros 188 e 407 precisaram de 5% para ficar em cerca de 450 e 460 N. O lauril sulfato de sódio (SLS), mesmo com 5%, ficou em cerca de 900 N.`,
  caso_en: `Magnesium stearate (MgSt) lubricates very well, but it can weaken the tablet and delay disintegration and dissolution. The video, in Portuguese, shows this effect and compares MgSt with more hydrophilic alternatives.

The chart uses tablets with mannitol, all at about 255 MPa, and takes an ejection force below 600 N as good lubrication. At 1%, MgSt gave about 380 N and sodium stearyl fumarate (SSF) about 360 N. Poloxamers 188 and 407 needed 5% to reach about 450 and 460 N. Sodium lauryl sulfate (SLS), even at 5%, gave about 900 N.`,
  pontos: ['Neste sistema com manitol, o SSF igualou o MgSt na mesma concentração, 1%.', 'Os poloxâmeros também lubrificaram, mas com cinco vezes mais material.', 'O resultado depende da formulação: com outros diluentes, a ordem pode mudar.', 'Não há um substituto universal do MgSt. Compare força de ejeção, resistência, desintegração e dissolução na sua fórmula.'],
  pontos_en: ['In this mannitol system, SSF matched MgSt at the same concentration, 1%.', 'Poloxamers also lubricated, but with five times more material.', 'The result depends on the formulation: with other fillers the order can change.', 'There is no universal replacement for MgSt. Compare ejection force, strength, disintegration and dissolution in your own formula.'],
  materiais: [['Fang et al., Hydrophilic Lubricants in Pharmaceutical Solid Dosage Forms, Pharmaceutics 2026, 18(11), 1384', 'https://doi.org/10.3390/pharmaceutics18111384'], ['de Backere et al., Impact of alternative lubricants on process and tablet quality for direct compression, Int J Pharm 2022, 624, 122012', 'https://doi.org/10.1016/j.ijpharm.2022.122012']],
},
];
