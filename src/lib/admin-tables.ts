import { CATEGORIES, FORMATS, KINDS, SEGMENTS } from './taxonomy';
export type Field = { k: string; l: string; type?: 'text' | 'area' | 'select' | 'date' | 'bool' | 'list' | 'url' | 'int' | 'read'; opts?: [string, string][]; req?: boolean; help?: string };
export type Table = { l: string; order: string; title: string; sub: string[]; create: boolean; preview?: (r: any) => string; fields: Field[] };
const o = (l: { id: string; pt: string }[]): [string, string][] => l.map((x) => [x.id, x.pt]);
const pub: Field = { k: 'status', l: 'Situação', type: 'select', opts: [['draft', 'Rascunho'], ['published', 'Publicado']] };
const slug: Field = { k: 'slug', l: 'Endereço da página', req: true, help: 'Letras minúsculas, números e hífens. Não mude depois de publicar.' };

export const TABLES: Record<string, Table> = {
  articles: { l: 'Notícias e artigos', order: 'published_at.desc', title: 'title_en', sub: ['status', 'kind', 'published_at'], create: true, preview: (r) => `/scientific-news/${r.slug}`, fields: [
    { k: 'title_en', l: 'Título em inglês', req: true }, { k: 'title_pt', l: 'Título em português' }, slug,
    { k: 'kind', l: 'Tipo', type: 'select', opts: o(KINDS), help: 'Conteúdo patrocinado aparece identificado como publicidade.' }, { k: 'category', l: 'Tema', type: 'select', opts: o(CATEGORIES) },
    { k: 'summary_en', l: 'Resumo em inglês', type: 'area' }, { k: 'summary_pt', l: 'Resumo em português', type: 'area' },
    { k: 'body_en', l: 'Texto em inglês', type: 'area', help: 'Separe os parágrafos com uma linha vazia.' }, { k: 'body_pt', l: 'Texto em português', type: 'area' },
    { k: 'author', l: 'Autoria' }, { k: 'source_name', l: 'Fonte' }, { k: 'source_url', l: 'Link da fonte', type: 'url' }, { k: 'image_url', l: 'Endereço da imagem', type: 'url' },
    { k: 'sponsor_name', l: 'Patrocinador', help: 'Obrigatório em conteúdo patrocinado.' }, { k: 'published_at', l: 'Data de publicação', type: 'date', req: true }, pub] },
  companies: { l: 'Empresas', order: 'name.asc', title: 'name', sub: ['status', 'segment', 'country'], create: true, preview: (r) => `/industry-partners/${r.slug}`, fields: [
    { k: 'name', l: 'Nome', req: true }, slug, { k: 'country', l: 'País, em inglês', req: true }, { k: 'segment', l: 'Segmento', type: 'select', opts: o(SEGMENTS) },
    { k: 'categories', l: 'Categorias', type: 'list' }, { k: 'products', l: 'Produtos', type: 'list' }, { k: 'services', l: 'Serviços', type: 'list' }, { k: 'technologies', l: 'Tecnologias', type: 'list' }, { k: 'equipment', l: 'Equipamentos', type: 'list' },
    { k: 'description_en', l: 'Descrição em inglês', type: 'area' }, { k: 'description_pt', l: 'Descrição em português', type: 'area' },
    { k: 'website', l: 'Site', type: 'url' }, { k: 'logo_url', l: 'Endereço do logotipo', type: 'url' }, { k: 'featured', l: 'Em destaque', type: 'bool' }, { k: 'sponsored', l: 'Presença paga (mostra “Publicidade”)', type: 'bool' }, pub] },
  campaigns: { l: 'Campanhas', order: 'created_at.desc', title: 'name', sub: ['status', 'placement', 'advertiser'], create: true, fields: [
    { k: 'name', l: 'Nome interno', req: true }, { k: 'advertiser', l: 'Anunciante', req: true },
    { k: 'placement', l: 'Onde aparece', type: 'select', opts: [['home', 'Página inicial'], ['radar', 'Radar Regulatório'], ['patents', 'Avalia Patentes'], ['api', 'Prospecta IFA'], ['news', 'Notícias'], ['directory', 'Diretório de empresas']] },
    { k: 'format', l: 'Formato', type: 'select', opts: o(FORMATS.filter((f) => f.id !== 'home_banner')) },
    { k: 'title_en', l: 'Título em inglês', req: true }, { k: 'title_pt', l: 'Título em português' }, { k: 'text_en', l: 'Texto em inglês', type: 'area' }, { k: 'text_pt', l: 'Texto em português', type: 'area' },
    { k: 'image_url', l: 'Endereço da imagem', type: 'url' }, { k: 'link', l: 'Link de destino', type: 'url' }, { k: 'starts_on', l: 'Início', type: 'date', req: true }, { k: 'ends_on', l: 'Fim', type: 'date' },
    { k: 'status', l: 'Situação', type: 'select', opts: [['draft', 'Rascunho'], ['active', 'Ativa'], ['paused', 'Pausada']] }] },
  ad_requests: { l: 'Pedidos de anúncio', order: 'created_at.desc', title: 'company_name', sub: ['status', 'country', 'created_at'], create: false, fields: [
    ...[['company_name', 'Empresa'], ['country', 'País'], ['contact_person', 'Contato'], ['email', 'E-mail'], ['website', 'Site'], ['segment', 'Segmento'], ['products', 'Produtos ou serviços'], ['interests', 'Interesses'], ['description', 'Campanha'], ['created_at', 'Recebido em']].map(([k, l]) => ({ k, l, type: 'read' as const })),
    { k: 'status', l: 'Situação', type: 'select', opts: [['new', 'Novo'], ['contacted', 'Em contato'], ['won', 'Fechado'], ['lost', 'Perdido']] }, { k: 'notes', l: 'Anotações', type: 'area' }] },
  contact_messages: { l: 'Mensagens', order: 'created_at.desc', title: 'name', sub: ['status', 'subject', 'created_at'], create: false, fields: [
    ...[['name', 'Nome'], ['email', 'E-mail'], ['subject', 'Assunto'], ['message', 'Mensagem'], ['created_at', 'Recebida em']].map(([k, l]) => ({ k, l, type: 'read' as const })),
    { k: 'status', l: 'Situação', type: 'select', opts: [['new', 'Nova'], ['answered', 'Respondida']] }] },
  radar_items: { l: 'Radar Regulatório', order: 'id.asc', title: 't', sub: ['a', 'i', 'v'], create: true, preview: () => '/radar-regulatorio', fields: [
    { k: 'id', l: 'Código único', req: true, help: 'Ex.: a7. Não mude depois de criar.' }, { k: 't', l: 'Título', req: true },
    { k: 'a', l: 'Jurisdição', type: 'select', opts: ['ANVISA', 'FDA', 'União Europeia', 'ICH e OMS'].map((x) => [x, x]) },
    { k: 'm', l: 'Tema', type: 'select', opts: ['Qualidade e BPF', 'Registro', 'Estabilidade', 'Impurezas', 'Clínico', 'Digital e IA', 'Dispositivos'].map((x) => [x, x]) },
    { k: 'h', l: 'Horizonte', type: 'int', opts: [['0', 'Em vigor'], ['1', 'Até 6 meses'], ['2', '6 a 18 meses'], ['3', 'Monitorar']] }, { k: 'i', l: 'Impacto', type: 'select', opts: ['alto', 'médio', 'baixo'].map((x) => [x, x]) },
    { k: 's', l: 'Status' }, { k: 'd', l: 'Próximo marco', type: 'date' }, { k: 'r', l: 'Resumo', type: 'area' }, { k: 'c', l: 'Ação recomendada', type: 'area' }, { k: 'o', l: 'Responsável' }, { k: 'u', l: 'Link da fonte', type: 'url' }, { k: 'v', l: 'Conferido em', type: 'date' }] },
};
