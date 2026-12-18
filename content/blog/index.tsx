import type { PageInfo } from '@rspress/core/dist/theme/webMcp/types.js';
import { useLang, usePages } from '@rspress/core/runtime';

export const frontmatter = {
  title: '交互式示例页',
  pageType: 'doc',
  sidebar: false,
  outline: false,
  footer: false,
};

const useBlogPages = (limit?: number) => {
  const { pages } = usePages();
  const lang = useLang();
  const defaultDate = new Date('1970-01-01');

  const getDate = (page: (typeof pages)[number]) =>
    page.frontmatter?.date
      ? new Date(page.frontmatter.date as string)
      : defaultDate;

  const blogPages = pages
    .filter(page => page.lang === lang)
    .filter(
      page =>
        page.routePath.includes('/blog/') && !page.routePath.endsWith('/blog/'),
    )
    .sort((a, b) => {
      return getDate(b).getTime() - getDate(a).getTime();
    })
    .slice(0, limit);

  return limit !== undefined ? blogPages.slice(0, limit) : blogPages;
}

const formatLocalDateTime = (date = new Date()) => {
  const pad = (n: number) => String(n).padStart(2, "0");

  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());

  return `${year}-${month}-${day}`;
}

const BlogLi = (page: PageInfo) => {
  const defaultDate = new Date('1970-01-01');
  const href = page.routePath;
  const title = page.title;

  const date = page.frontmatter?.date ? new Date(page.frontmatter.date as string) : defaultDate;

  return (
    <li key={href}>
      <a href={href} className='flex justify-between flex-nowrap'>
        <span className='whitespace-nowrap overflow-hidden text-ellipsis'>{title}</span>
        <span className='whitespace-nowrap'>{formatLocalDateTime(date)}</span>
      </a>
    </li>
  );
}

export default function BlogList() {
  const pages = useBlogPages(9).map((page) =>
    BlogLi(page)
  )
  return (
    <ol className="pt-12 font-mono text-xl">
      {pages}
    </ol>
  );
}
