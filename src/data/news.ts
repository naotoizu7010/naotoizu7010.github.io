import { content } from './content.ts';
import type { NewsItem, NewsTag } from './types';

/* タグの色。/news の区分の切り替えは、この順に並べる */
export const tagColor: Record<NewsTag, string> = {
  AWARD: 'red',
  PAPER: 'green',
  TALK: 'blue',
  ARTICLE: 'orange',
  MEDIA: 'teal',
  RELEASE: 'purple',
};

/* お知らせを新しい順に並べたもの。トップと /news で使う */
export const news: NewsItem[] = [...content.news].sort((a, b) => b.date.localeCompare(a.date));

/* トップの行のリンク先。記事は /news で開いた状態、業績だけなら Research の該当箇所。両方あるときは記事 */
export const newsHref = (n: NewsItem) => {
  if (n.article) return `/news/#${n.article.id}`;
  if (n.research) return `/research/#${n.research}`;
  return n.href;
};

export const isExternal = (href: string) => /^https?:\/\//.test(href);
