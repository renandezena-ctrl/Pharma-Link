import list from '../../content/videos.mjs';
import { safeUrl } from './content';
import { L, type Lang } from './i18n';
import { CATEGORIES } from './taxonomy';

type Raw = { youtube: string; data: string; tema: string; duracao?: string; formato?: string; titulo: string; titulo_en?: string; caso: string; caso_en?: string; pontos?: string[]; pontos_en?: string[]; materiais?: [string, string][] };
/** ratio: width / height of an upright video, or nothing for the usual 16:9. cover: address of the picture. */
export type Video = Raw & { id: string; slug: string; ratio?: number; cover: string };
/** The 11-character code of a YouTube video, from any of its usual addresses. */
const code = (u: string) => String(u ?? '').match(/^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})(?![\w-])/)?.[1];
const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 70).replace(/^-|-$/g, '');

/** Lessons of content/videos.mjs, newest first. One with a mistake is left out, so that it does not take the site down. */
export const VIDEOS: Video[] = (list as unknown as Raw[]).flatMap((v) => {
  const id = code(v?.youtube), wrong = !id ? 'youtube' : !/^\d{4}-\d\d-\d\d$/.test(v.data) || Number.isNaN(+new Date(v.data)) ? 'data' : !CATEGORIES.some((c) => c.id === v.tema) ? 'tema' : !v.titulo ? 'titulo' : !v.caso ? 'caso' : '';
  if (wrong || !id) { console.warn(`content/videos.mjs: '${v?.titulo ?? '?'}' ficou de fora, confira '${wrong}'`); return []; }
  const short = /\/shorts\//.test(v.youtube), [w, h] = (v.formato ?? (short ? '9:16' : '16:9')).split(':').map(Number), ratio = w > 0 && h > w ? w / h : undefined;
  return [{ ...v, id, ratio, cover: `https://i.ytimg.com/vi/${id}/${short ? 'oardefault' : 'hqdefault'}.jpg`, slug: `${slug(v.titulo)}-${id.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5)}`, materiais: (v.materiais ?? []).filter((m) => m?.[0] && safeUrl(m[1])) }];
}).sort((a, b) => b.data.localeCompare(a.data));

export const videoTitle = (v: Video, lang: Lang) => L(lang, v.titulo_en || v.titulo, v.titulo);
export const videoText = (v: Video, lang: Lang) => L(lang, v.caso_en || v.caso, v.caso);
export const videoPoints = (v: Video, lang: Lang) => (lang === 'en' && v.pontos_en?.length ? v.pontos_en : v.pontos) ?? [];
/** Language of a text that may have no English version. */
export const textLang = (en: string | undefined, lang: Lang) => (lang === 'en' && !en ? 'pt-BR' : undefined);
