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
  youtube: 'https://youtube.com/shorts/x2pdDrirW98',
  data: '2027-01-02',
  tema: 'analytical',
  duracao: '2 min 28 s',
  formato: '4:5',
  titulo: 'Impureza desconhecida no comprimido: a reação entre o blíster e a povidona', titulo_en: 'Unknown impurity in a tablet: the reaction between the blister and povidone',
  caso: `Um comprimido em blíster de PVC passou a mostrar um pico desconhecido na estabilidade: 1,2% em relação ao ativo, acima do limite de identificação. De onde ele veio?

Origem: o placebo, sem ativo, também formou a impureza no blíster. Nos comprimidos a granel e nos guardados em vidro âmbar, ela não foi detectada. No blíster, apareceu após uma semana a 25 °C e 60% de umidade relativa.

Identificação: 96 comprimidos foram extraídos e concentrados em 500 µL. A espectrometria de massas de alta resolução levou à fórmula C14H25NO3S. No próprio comprimido estavam os dois precursores: um dissulfeto, ligado ao estabilizante do PVC, e a 2-pirrolidona, ligada à povidona.

Confirmação: a reação entre o DMTE, estabilizante de estanho do PVC, e a 2-pirrolidona gerou um produto com o mesmo tempo de retenção e o mesmo espectro de fragmentação da impureza. Após 112 injeções para isolar o composto, a RMN mostrou o enxofre ligado ao carbono 5 do anel.

Alcance: é o estudo de um produto. O estabilizante de estanho formou cerca de dez vezes mais impureza do que o dissulfeto, o que sugere, sem provar, um papel catalítico do metal. O artigo não avalia a toxicidade.

Fonte: Vaneeckhaute et al., Pharmaceutics 2026, 18, 1153. Entre os autores há funcionários do fabricante e do laboratório contratado por ele. Conteúdo técnico informativo.`,
  caso_en: `During stability testing, a tablet in a PVC blister began to show an unknown peak: 1.2% relative to the active, above the identification threshold. Where did it come from?

Origin: the placebo, with no active, also formed the impurity in the blister. It was not detected in bulk tablets or in those kept in amber glass. In the blister, it appeared after one week at 25 °C and 60% relative humidity.

Identification: 96 tablets were extracted and concentrated to 500 µL. High-resolution mass spectrometry led to the formula C14H25NO3S. Both precursors were in the tablet itself: a disulfide, linked to the PVC stabiliser, and 2-pyrrolidone, linked to povidone.

Confirmation: the reaction between DMTE, the tin stabiliser in the PVC, and 2-pyrrolidone gave a product with the same retention time and the same fragmentation spectrum as the impurity. After 112 injections to isolate the compound, NMR showed the sulfur bonded to carbon 5 of the ring.

Scope: this is a study of one product. The tin stabiliser formed about ten times more impurity than the disulfide, which suggests, but does not prove, a catalytic role for the metal. The article does not assess toxicity.

Source: Vaneeckhaute et al., Pharmaceutics 2026, 18, 1153. The authors include employees of the manufacturer and of the laboratory it contracted. The video is in Portuguese. Technical content for information only.`,
  pontos: ['O placebo na embalagem final separa o que vem do ativo do que vem do excipiente e do blíster.', 'Procure os precursores no próprio comprimido: eles indicam os dois lados da reação.', 'Massa exata propõe a fórmula; síntese e RMN definem a estrutura.', 'Na avaliação de risco, inclua o estabilizante do PVC e as impurezas da povidona.'],
  pontos_en: ['A placebo in the final pack separates what comes from the active from what comes from the excipient and the blister.', 'Look for the precursors in the tablet itself: they point to the two sides of the reaction.', 'Accurate mass proposes the formula; synthesis and NMR define the structure.', 'In the risk assessment, include the PVC stabiliser and the impurities in povidone.'],
  materiais: [['Artigo completo, acesso aberto (Pharmaceutics, 2026)', 'https://doi.org/10.3390/pharmaceutics18091153']],
},
{
  youtube: 'https://youtube.com/shorts/u03IctRE-b8',
  data: '2027-01-01',
  tema: 'patents',
  duracao: '1 min 44 s',
  formato: '9:16',
  titulo: 'O ativo entrou na pele? Pedido de patente avalia a permeação por ultrassom', titulo_en: 'Did the active get into the skin? Patent application assesses permeation by ultrasound',
  caso: `A célula de Franz é a referência para medir a permeação cutânea, mas é um teste fora do corpo: não mostra a circulação nem a resposta do tecido. O pedido de patente BR 10 2026 007802-6, publicado em setembro de 2026, propõe avaliar a pele in vivo com ultrassom.

Método: três leituras, antes e depois da aplicação. O modo B mostra a estrutura da pele, o Doppler mostra a circulação e a elastografia mede a rigidez. São 12 etapas, mais uma opcional, com ambiente controlado, ajustes travados e transdutor preso a um suporte.

Resultados: no teste com minoxidil a 5%, a área com vasos subiu de 6,4% para 21,9% em 45 minutos, e a rigidez da derme caiu cerca de 38%. No rosto, com ácido hialurônico, 5 pulsos por segundo deixaram a pele mais rígida, e 3 pulsos a relaxaram.

Limites: o teste com minoxidil foi em uma só paciente, sem controle descrito. O ultrassom mostra o efeito no tecido, não a concentração do ativo. E o brilho da imagem caiu com minoxidil, mas subiu com outros produtos.

Situação: pedido não é patente, e o exame ainda precisa ser feito. A Lei 9.279/1996 (art. 10, VIII) não considera invenção os métodos de diagnóstico aplicados ao corpo humano. Se este caso se enquadra, cabe ao INPI dizer.

Conteúdo informativo. Não é orientação médica nem jurídica. Narração e personagem geradas por computador.`,
  caso_en: `The Franz cell is the reference for measuring skin permeation, but it is a test outside the body: it shows neither blood flow nor the response of the tissue. Patent application BR 10 2026 007802-6, published in September 2026, proposes assessing the skin in vivo with ultrasound.

Method: three readings, before and after application. B-mode shows the structure of the skin, Doppler shows blood flow and elastography measures stiffness. There are 12 steps, plus an optional one, with a controlled environment, locked settings and the transducer fixed to a support.

Results: in the test with 5% minoxidil, the area with vessels rose from 6.4% to 21.9% in 45 minutes, and the stiffness of the dermis fell by about 38%. On the face, with hyaluronic acid, 5 pulses per second made the skin stiffer, and 3 pulses relaxed it.

Limits: the minoxidil test was on a single patient, with no control described. Ultrasound shows the effect on the tissue, not the concentration of the active. And image brightness fell with minoxidil but rose with other products.

Status: an application is not a patent, and it has yet to be examined. Brazilian Law 9,279/1996 (art. 10, VIII) does not consider diagnostic methods applied to the human body to be inventions. Whether this case falls under that rule is for INPI to say. The video is in Portuguese.

For information only. This is not medical or legal advice. Computer-generated narration and character.`,
  pontos: ['Efeito no tecido é uma medida indireta: não prova quanto ativo entrou.', 'Sem controle e com uma só paciente, o resultado é um indício, não uma validação.', 'Padronizar ambiente, ajustes e posição do transdutor é o que torna as leituras comparáveis.', 'Pedido não é patente: o INPI ainda vai examinar se o método pode ser protegido.'],
  pontos_en: ['An effect on the tissue is an indirect measure: it does not prove how much active got in.', 'With no control and a single patient, the result is a hint, not a validation.', 'Standardising the environment, settings and transducer position is what makes readings comparable.', 'An application is not a patent: INPI has yet to examine whether the method can be protected.'],
  materiais: [['Busca de patentes do INPI: BR 10 2026 007802-6', 'https://busca.inpi.gov.br/pePI/'], ['Lei 9.279/1996, art. 10 (Planalto)', 'https://www.planalto.gov.br/ccivil_03/leis/l9279.htm']],
},
{
  youtube: 'https://youtube.com/shorts/rANvzxsqFGM',
  data: '2026-12-27',
  tema: 'excipients',
  duracao: '1 min 35 s',
  formato: '4:5',
  titulo: 'Ajuste das propriedades reológicas de suspensões veterinárias', titulo_en: 'Adjusting the rheological properties of veterinary suspensions',
  caso: `Viscosidade alta não basta para estabilizar uma suspensão: ela só atrasa a queda das partículas. O que as mantém suspensas é a tensão de escoamento, o mínimo para o líquido começar a fluir.

O exemplo é uma suspensão oral para animais com 10% de triclabendazol. O estabilizante, 1,4% da fórmula, combina celulose microcristalina e carboximetilcelulose. A suspensão ficou com viscosidade de 2,7 Pa·s e tensão de escoamento de 5 Pa.

Preparo: a celulose é dispersa só em água, com baixo cisalhamento. Depois, o alto cisalhamento ativa a rede. Após 15 minutos de repouso, entram os outros ingredientes.

Uso: na dosagem, o gel flui. A viscosidade cai cerca de 160 vezes quando a taxa de cisalhamento vai de 0,1 para 100 por segundo. Em repouso, a estrutura volta: 20% em segundos, 50% em pouco mais de 4 minutos e 100% em 24 horas.

Limites: os dados são do fabricante do excipiente (JRS Pharma), a curva de viscosidade foi medida sem o fármaco e o folheto não mostra os resultados de estabilidade.

Conteúdo técnico informativo.`,
  caso_en: `High viscosity is not enough to stabilise a suspension: it only slows the settling of the particles. What keeps them suspended is the yield stress, the minimum needed for the liquid to start flowing.

The example is an oral suspension for animals with 10% triclabendazole. The stabiliser, 1.4% of the formula, combines microcrystalline cellulose and carboxymethylcellulose. The suspension had a viscosity of 2.7 Pa·s and a yield stress of 5 Pa.

Preparation: the cellulose is dispersed in water alone, at low shear. High shear then activates the network. After 15 minutes of rest, the other ingredients are added.

Use: during dosing, the gel flows. Viscosity falls about 160-fold when the shear rate goes from 0.1 to 100 per second. At rest, the structure returns: 20% within seconds, 50% in just over 4 minutes and 100% in 24 hours.

Limits: the data come from the excipient manufacturer (JRS Pharma), the viscosity curve was measured without the drug, and the brochure does not show the stability results. The video is in Portuguese.

Technical content, for information only.`,
  pontos: ['Meça a tensão de escoamento, não só a viscosidade.', 'A ordem de preparo importa: ative a celulose em água antes de juntar os outros ingredientes.', 'O gel precisa fluir na dosagem e recuperar a estrutura em repouso (tixotropia).', 'Confirme os dados do fornecedor na sua própria fórmula, com o fármaco.'],
  pontos_en: ['Measure the yield stress, not only the viscosity.', 'The order of preparation matters: activate the cellulose in water before adding the other ingredients.', 'The gel must flow during dosing and recover its structure at rest (thixotropy).', 'Confirm the supplier\'s data in your own formula, with the drug.'],
  materiais: [['Folheto técnico da JRS Pharma (PDF, em inglês)', 'https://cms.jrs.de/pharma-wAssets/docs/technical-information/ti-mcg-animal-health.pdf']],
},
{
  youtube: 'https://youtube.com/shorts/Sn3jHxJz3OU',
  data: '2026-12-25',
  tema: 'patents',
  duracao: '1 min 40 s',
  formato: '4:5',
  titulo: 'Uso de ramnolipídeo contra a inflamação do envelhecimento e a senescência celular', titulo_en: 'Rhamnolipid against the inflammation of ageing and cellular senescence',
  caso: `A Natura pediu ao INPI a patente BR 10 2026 005249-3, publicada em agosto de 2026. O ativo é o ramnolipídeo, um biossurfactante com uma parte de açúcar (ramnose) e caudas de ácido graxo.

Processo: a bactéria Pseudomonas aeruginosa fermenta óleo de andiroba (60 g/L) por 5 a 7 dias, com recirculação de espuma. O rendimento é de 20 a 22 g/L, seguido de centrifugação e spray dryer.

Resultados: em células expostas à radiação UVB por sete dias, o extrato a 0,003% reduziu a interleucina 8 (56%), a p21 (43%), a interleucina 6 (32%), a p53 (30%) e a MMP-12 (16%). Na p21, o efeito cresceu com a dose.

Limites: o p16 não mudou, embora seja citado na reivindicação 4. Os dados são só in vitro, e o pedido não informa o número de amostras de cada ensaio.

A empresa já tem uma patente, depositada em 2017, do processo com resíduo de andiroba ou murumuru. Agora reivindica também o uso contra o envelhecimento da pele. Se o pedido virar patente, o fim estimado é 5 de março de 2046.

Conteúdo informativo. Não é orientação médica nem jurídica.`,
  caso_en: `Natura filed patent application BR 10 2026 005249-3 at the Brazilian patent office (INPI), published in August 2026. The active is rhamnolipid, a biosurfactant with a sugar part (rhamnose) and fatty acid tails.

Process: the bacterium Pseudomonas aeruginosa ferments andiroba oil (60 g/L) for 5 to 7 days, with foam recirculation. The yield is 20 to 22 g/L, followed by centrifugation and spray drying.

Results: in cells exposed to UVB radiation for seven days, the extract at 0.003% reduced interleukin 8 (56%), p21 (43%), interleukin 6 (32%), p53 (30%) and MMP-12 (16%). For p21, the effect grew with the dose.

Limits: p16 did not change, although claim 4 mentions it. The data are in vitro only, and the application does not state the number of samples in each assay.

The company already has a patent, filed in 2017, on the process with andiroba or murumuru residue. It now also claims the use against skin ageing. If the application becomes a patent, the estimated end is 5 March 2046. The video is in Portuguese.

For information only. This is not medical or legal advice.`,
  pontos: ['Pedido não é patente: o INPI ainda vai examinar a novidade e a atividade inventiva.', 'Compare as reivindicações com os dados: um marcador reivindicado pode não ter mostrado efeito.', 'A patente anterior da própria empresa também conta na análise de novidade.', 'Resultado em células não garante o mesmo efeito em pessoas.'],
  pontos_en: ['An application is not a patent: INPI still has to examine novelty and inventive step.', 'Compare the claims with the data: a marker in the claims may have shown no effect.', 'The company\'s own earlier patent also counts in the novelty analysis.', 'A result in cells does not guarantee the same effect in people.'],
  materiais: [['Avalia Patentes, Pharma Link: BR 10 2026 005249-3', 'https://renandezena-ctrl.github.io/Pharma-Link/pt/avalia-patentes/'], ['US 10,801,053 B2: ramnolipídeo com resíduo de andiroba ou murumuru', 'https://patents.google.com/patent/US10801053B2/en']],
},
{
  youtube: 'https://youtube.com/shorts/UPd1YPpsR88',
  data: '2026-12-25',
  tema: 'patents',
  duracao: '1 min 14 s',
  formato: '4:5',
  titulo: 'A patente principal da semaglutida venceu no Brasil em março de 2026. Isso encerra o assunto? Não.', titulo_en: 'The main semaglutide patent expired in Brazil in March 2026. Is that the end of it? No.',
  caso: `A patente principal da semaglutida venceu no Brasil em 20 de março de 2026. Mas a Novo Nordisk tem um novo pedido no INPI, o BR 11 2026 004196, ainda pendente.

O alvo agora é a dose. O pedido internacional reivindica a semaglutida para controle do peso, aplicada sob a pele, em cerca de 7,2 mg por semana, o triplo da dose de 2,4 mg. Também cita doença cardiovascular, hepática (MASH) e renal crônica.

No estudo do pedido, com 1.407 adultos com obesidade e 72 semanas, a redução média de peso foi de 20,7% com 7,2 mg, 17,5% com 2,4 mg e 2,4% com placebo, em uma estimativa que supõe o tratamento mantido. Os efeitos gastrointestinais também foram mais frequentes: 70,8%, 61,2% e 42,8%.

Se virar patente, o fim estimado é 15 de janeiro de 2046. As reivindicações em análise no Brasil podem ser diferentes do texto internacional.

Conteúdo informativo. Não é orientação médica nem jurídica.`,
  caso_en: `The main semaglutide patent expired in Brazil on 20 March 2026. But Novo Nordisk has a new application at the Brazilian patent office (INPI), BR 11 2026 004196, still pending.

The target now is the dose. The international application claims semaglutide for weight management, given under the skin, at about 7.2 mg per week, three times the 2.4 mg dose. It also mentions cardiovascular disease, liver disease (MASH) and chronic kidney disease.

In the study in the application, with 1,407 adults with obesity over 72 weeks, the average weight reduction was 20.7% with 7.2 mg, 17.5% with 2.4 mg and 2.4% with placebo, in an estimate that assumes treatment was kept up. Gastrointestinal effects were also more frequent: 70.8%, 61.2% and 42.8%.

If it becomes a patent, the estimated end is 15 January 2046. The claims under review in Brazil may differ from the international text. The video is in Portuguese.

For information only. This is not medical or legal advice.`,
  pontos: ['Pedido não é patente: ele ainda passa pelo exame do INPI e pode ser reduzido, alterado ou negado.', 'O fim da patente da molécula não encerra a análise de liberdade de operação.', 'Quem desenvolve semaglutida precisa olhar também dose, uso e formulação.'],
  pontos_en: ['An application is not a patent: INPI still has to examine it, and it can be narrowed, changed or refused.', 'The end of the molecule patent does not close the freedom to operate analysis.', 'Anyone developing semaglutide also needs to look at dose, use and formulation.'],
  materiais: [['Avalia Patentes, Pharma Link: BR 11 2026 004196', 'https://renandezena-ctrl.github.io/Pharma-Link/pt/avalia-patentes/'], ['Anvisa, 20/03/2026: semaglutida', 'https://agenciagov.ebc.com.br/noticias/202603/anvisa-divulga-atualizacao-sobre-pedidos-de-registro-de-semaglutida']],
},
{
  youtube: 'https://youtube.com/shorts/5CKHD6FhrGo',
  data: '2026-12-24',
  tema: 'quality-control',
  duracao: '1 min 22 s',
  formato: '4:5',
  titulo: 'O laudo do fornecedor não basta: 3 lições de uma warning letter da FDA', titulo_en: 'The supplier certificate is not enough: 3 lessons from an FDA warning letter',
  caso: `Em dezembro de 2026, a FDA publicou uma warning letter enviada a um fabricante de medicamentos isentos de prescrição em Atlanta, depois de uma inspeção em junho. O vídeo resume três falhas apontadas pela agência.

Matérias-primas: o etanol foi aceito com um laudo sem análise de impurezas, como o metanol, e a glicerina foi usada sem teste próprio para dietilenoglicol (DEG) e etilenoglicol (EG). A carta não relata contaminação encontrada.

Investigações: um resultado fora de especificação aos 12 meses de estabilidade foi atribuído à evaporação da amostra, sem justificativa científica suficiente para a FDA. No sistema de água, a bactéria Ralstonia pickettii reapareceu entre julho de 2024 e maio de 2026.

Unidade da qualidade: faltou controle adequado sobre validação, laboratório e estabilidade.`,
  caso_en: `In December 2026, the FDA published a warning letter sent to a manufacturer of over-the-counter medicines in Atlanta, after an inspection in June. The video, in Portuguese, sums up three failures raised by the agency.

Raw materials: ethanol was accepted with a certificate that had no analysis of impurities such as methanol, and glycerin was used with no in-house test for diethylene glycol (DEG) and ethylene glycol (EG). The letter does not report any contamination found.

Investigations: an out-of-specification result at 12 months of stability was put down to evaporation of the sample, without enough scientific justification for the FDA. In the water system, the bacterium Ralstonia pickettii kept coming back between July 2024 and May 2026.

Quality unit: there was no adequate control over validation, laboratory and stability.`,
  pontos: ['Confirme o laudo do fornecedor com testes próprios, sobretudo metanol no etanol e DEG e EG na glicerina.', 'Só invalide um resultado fora de especificação com causa demonstrada, e avalie os outros lotes.', 'Contaminação que se repete na água pede causa raiz e ação que resolva.', 'A FDA pediu resposta em 15 dias úteis, testes de amostras retidas em até 30 dias e a revisão de três anos de resultados invalidados.'],
  pontos_en: ['Confirm the supplier certificate with your own tests, above all methanol in ethanol and DEG and EG in glycerin.', 'Invalidate an out-of-specification result only with a demonstrated cause, and assess the other batches.', 'Contamination that keeps returning in water calls for a root cause and an action that solves it.', 'The FDA asked for a reply in 15 working days, tests of retained samples within 30 days and a review of three years of invalidated results.'],
  materiais: [['FDA, warning letter 320-27-31, S.S.S. Company, Dec 10, 2026', 'https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/warning-letters/sss-company-738500-international']],
},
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
