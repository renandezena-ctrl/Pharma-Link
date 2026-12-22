type T = { id: string; en: string; pt: string };
export const CATEGORIES: T[] = [
  { id: 'industry', en: 'Pharmaceutical industry', pt: 'Indústria farmacêutica' },
  { id: 'development', en: 'Pharmaceutical development', pt: 'Desenvolvimento farmacêutico' },
  { id: 'research', en: 'Research and development', pt: 'Pesquisa e desenvolvimento' },
  { id: 'technology', en: 'Pharmaceutical technology', pt: 'Tecnologia farmacêutica' },
  { id: 'solid-state', en: 'Polymorphism and solid state', pt: 'Polimorfismo e estado sólido' },
  { id: 'apis', en: 'Active pharmaceutical ingredients', pt: 'Insumos farmacêuticos ativos' },
  { id: 'excipients', en: 'Excipients', pt: 'Excipientes' },
  { id: 'analytical', en: 'Analytical equipment', pt: 'Equipamentos analíticos' },
  { id: 'regulatory', en: 'Regulatory intelligence', pt: 'Inteligência regulatória' },
  { id: 'patents', en: 'Pharmaceutical patents', pt: 'Patentes farmacêuticas' },
  { id: 'innovation', en: 'Innovation and new technologies', pt: 'Inovação e novas tecnologias' },
  { id: 'quality-control', en: 'Quality control', pt: 'Controle de qualidade' },
  { id: 'manufacturing', en: 'Pharmaceutical manufacturing', pt: 'Produção farmacêutica' },
];
export const KINDS: T[] = [
  { id: 'news', en: 'News', pt: 'Notícia' }, { id: 'article', en: 'Research summary', pt: 'Resumo de pesquisa' },
  { id: 'technical', en: 'Technical content', pt: 'Conteúdo técnico' }, { id: 'sponsored', en: 'Sponsored content', pt: 'Conteúdo patrocinado' },
];
export const SEGMENTS: (T & { items: [string, string][] })[] = [
  { id: 'pharmaceutical', en: 'Pharmaceutical Industry', pt: 'Indústria Farmacêutica', items: [['Drug product manufacturers', 'Fabricantes de medicamentos'], ['API manufacturers', 'Fabricantes de IFAs'], ['Excipients', 'Excipientes'], ['Pharmaceutical development', 'Desenvolvimento farmacêutico'], ['CDMOs and CROs', 'CDMOs e CROs'], ['Production technologies', 'Tecnologias de produção'], ['R&D services', 'Serviços de P&D']] },
  { id: 'chemical', en: 'Chemical Industry', pt: 'Indústria Química', items: [['Chemical reagents', 'Reagentes químicos'], ['Solvents', 'Solventes'], ['Analytical standards', 'Padrões analíticos'], ['Specialty chemicals', 'Produtos químicos especiais'], ['Molecule synthesis', 'Síntese de moléculas'], ['Characterization services', 'Serviços de caracterização'], ['Raw materials', 'Matérias-primas']] },
  { id: 'analytical', en: 'Analytical Equipment & Technology', pt: 'Equipamentos Analíticos e Tecnologia', items: [['HPLC and UHPLC', 'HPLC e UHPLC'], ['LC-MS/MS', 'LC-MS/MS'], ['GC-MS', 'GC-MS'], ['ICP-MS', 'ICP-MS'], ['FTIR', 'FTIR'], ['Raman', 'Raman'], ['DSC and TGA', 'DSC e TGA'], ['XRPD', 'XRPD'], ['Dissolution', 'Dissolução'], ['Particle size analysis', 'Análise granulométrica'], ['Laboratory equipment', 'Equipamentos de laboratório'], ['Scientific instrumentation', 'Instrumentação científica']] },
  { id: 'services', en: 'Specialized Services', pt: 'Serviços Especializados', items: [['Analytical laboratories', 'Laboratórios analíticos'], ['Consulting', 'Consultorias'], ['Regulatory services', 'Serviços regulatórios'], ['Stability studies', 'Estudos de estabilidade'], ['Extractables & Leachables', 'Extractables & Leachables'], ['Analytical development', 'Desenvolvimento analítico'], ['Physicochemical characterization', 'Caracterização físico-química'], ['Research and development', 'Pesquisa e desenvolvimento']] },
];
export const FORMATS: (T & { den: string; dpt: string })[] = [
  { id: 'home_banner', en: 'Homepage banners', pt: 'Banners na página inicial', den: 'A labelled banner on the most visited page.', dpt: 'Um banner identificado na página de entrada do portal.' },
  { id: 'banner', en: 'Platform banners', pt: 'Banners nos módulos', den: 'Shown inside the regulatory, patent or API tool.', dpt: 'Exibidos dentro da ferramenta regulatória, de patentes ou de IFA.' },
  { id: 'featured_company', en: 'Featured companies', pt: 'Empresas em destaque', den: 'Highlighted position in the company directory.', dpt: 'Posição de destaque no diretório de empresas.' },
  { id: 'sponsored_article', en: 'Sponsored technical articles', pt: 'Artigos técnicos patrocinados', den: 'Technical content published with a sponsor label.', dpt: 'Conteúdo técnico publicado com identificação do patrocinador.' },
  { id: 'equipment_launch', en: 'Equipment launches', pt: 'Lançamentos de equipamentos', den: 'New instruments for analytical and production teams.', dpt: 'Novos instrumentos para equipes analíticas e de produção.' },
  { id: 'chemical_product', en: 'Chemical products', pt: 'Produtos químicos', den: 'Reagents, solvents, standards and specialty chemicals.', dpt: 'Reagentes, solventes, padrões e químicos especiais.' },
  { id: 'api_excipient', en: 'APIs and excipients', pt: 'IFAs e excipientes', den: 'Reach the people who qualify suppliers.', dpt: 'Alcance quem qualifica fornecedores.' },
  { id: 'laboratory_service', en: 'Laboratory services', pt: 'Serviços laboratoriais', den: 'Testing, stability, characterization and E&L.', dpt: 'Ensaios, estabilidade, caracterização e E&L.' },
  { id: 'institutional', en: 'Institutional advertising', pt: 'Publicidade institucional', den: 'Brand presence for associations and companies.', dpt: 'Presença de marca para associações e empresas.' },
  { id: 'b2b_campaign', en: 'B2B marketing campaigns', pt: 'Campanhas de marketing B2B', den: 'Several formats combined over a set period.', dpt: 'Vários formatos combinados em um período definido.' },
];
export const INTERESTS: T[] = [
  { id: 'homepage_banner', en: 'Homepage Banner', pt: 'Banner na página inicial' }, { id: 'platform_banner', en: 'Platform Banner', pt: 'Banner nas plataformas' },
  { id: 'sponsored_article', en: 'Sponsored Article', pt: 'Artigo patrocinado' }, { id: 'featured_company', en: 'Featured Company', pt: 'Empresa em destaque' },
  { id: 'product_promotion', en: 'Product Promotion', pt: 'Divulgação de produto' }, { id: 'equipment_promotion', en: 'Equipment Promotion', pt: 'Divulgação de equipamento' },
];
export const label = (list: T[], id: string, lang: 'en' | 'pt') => list.find((x) => x.id === id)?.[lang] ?? id;
