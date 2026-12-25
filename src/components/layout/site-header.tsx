'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { HongyuLogoLink } from '@/components/layout/hongyu-logo';
import { LanguageSwitcher } from '@/components/layout/language-switcher';
import { useTranslation } from '@/lib/i18n-context';
import type { StorefrontLanguage } from '@/lib/storefront-languages';
import type { StorefrontNavColumn } from '@/lib/storefront-website-config-api';

type SiteHeaderProps = {
  overlay: boolean;
  dark?: boolean;
  languages: StorefrontLanguage[];
  locale: string;
  headerNavColumns: StorefrontNavColumn[];
  partnershipCtaLabel?: string;
};

function splitHref(href: string) {
  const [pathOnly = href, query = ''] = href.split('?');
  return { pathOnly, query };
}

function pathMatchesSection(pathname: string, href: string) {
  const { pathOnly } = splitHref(href);
  if (pathOnly === '/training') {
    return (
      pathname === '/training' ||
      pathname === '/course' ||
      pathname.startsWith('/course/') ||
      pathname.startsWith('/education')
    );
  }
  return pathname === pathOnly || pathname.startsWith(`${pathOnly}/`);
}

/** 子菜单高亮：带 query 的链接必须 path + query 全匹配；无 query 则按路径前缀。 */
function pathMatchesHref(pathname: string, searchParams: URLSearchParams, href: string) {
  const { pathOnly, query } = splitHref(href);

  if (pathOnly === '/training') {
    return pathMatchesSection(pathname, href);
  }

  if (query) {
    if (pathname !== pathOnly) return false;
    const required = new URLSearchParams(query);
    for (const [key, value] of required.entries()) {
      if (searchParams.get(key) !== value) return false;
    }
    return true;
  }

  return pathname === pathOnly || pathname.startsWith(`${pathOnly}/`);
}

function isColumnActive(pathname: string, column: StorefrontNavColumn) {
  const columnHref = column.href?.trim();
  if (columnHref && pathMatchesSection(pathname, columnHref)) return true;
  return column.items.some((item) => pathMatchesSection(pathname, item.href));
}

/** 同一菜单内可能有父子前缀重叠（如 /solutions 与 /solutions/v-clamp），只高亮最具体的一项。 */
function activeMenuItemIds(
  pathname: string,
  searchParams: URLSearchParams,
  items: StorefrontNavColumn['items'],
) {
  const matched = items
    .map((item) => {
      if (!pathMatchesHref(pathname, searchParams, item.href)) return null;
      const { pathOnly, query } = splitHref(item.href);
      return { id: item.id, pathLength: pathOnly.length, hasQuery: Boolean(query) };
    })
    .filter((entry): entry is { id: string; pathLength: number; hasQuery: boolean } => entry !== null);

  if (!matched.length) return new Set<string>();
  matched.sort((a, b) => b.pathLength - a.pathLength || Number(b.hasQuery) - Number(a.hasQuery));
  return new Set([matched[0].id]);
}

export function SiteHeader({
  overlay,
  dark = false,
  languages,
  locale,
  headerNavColumns,
  partnershipCtaLabel,
}: SiteHeaderProps) {
  const { t } = useTranslation();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [scrolled, setScrolled] = useState(!overlay);
  const ctaLabel = partnershipCtaLabel?.trim() || t('header.partnershipCtaDefault');

  useEffect(() => {
    if (!overlay) {
      setScrolled(true);
      return;
    }

    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [overlay]);

  const className = ['topnav', dark ? 'dark' : overlay ? 'overlay' : 'solid', scrolled ? 'scrolled' : '']
    .filter(Boolean)
    .join(' ');

  const transparentOverlay = overlay && !scrolled;

  return (
    <header className={className} id="topnav">
      <div className="container topnav-inner">
        <HongyuLogoLink light={dark || transparentOverlay} />
        <nav>
          {headerNavColumns.map((column) => {
            const active = isColumnActive(pathname, column);
            const columnHref = column.href?.trim() ?? '';
            const hasItems = column.items.length > 0;
            const activeItemIds = activeMenuItemIds(pathname, searchParams, column.items);
            const triggerClass = ['nav-dropdown-trigger', active ? 'active' : ''].filter(Boolean).join(' ');

            const triggerInner = (
              <>
                <span className="nav-dropdown-label" data-nav-label={column.name}>
                  <span className="nav-dropdown-label__text">{column.name}</span>
                </span>
                {hasItems ? (
                  <svg className="nav-dropdown-caret" viewBox="0 0 12 12" aria-hidden="true">
                    <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : null}
              </>
            );

            return (
              <div key={column.id} className={hasItems ? 'nav-dropdown' : 'nav-dropdown nav-dropdown--link-only'}>
                {columnHref ? (
                  <Link href={columnHref} className={triggerClass}>
                    {triggerInner}
                  </Link>
                ) : (
                  <span className={triggerClass} tabIndex={hasItems ? 0 : undefined}>
                    {triggerInner}
                  </span>
                )}
                {hasItems ? (
                  <div className="nav-dropdown-panel">
                    <div className="nav-dropdown-menu" role="menu">
                      {column.items.map((item) => (
                        <Link
                          key={item.id}
                          href={item.href}
                          className={activeItemIds.has(item.id) ? 'active' : undefined}
                          role="menuitem"
                        >
                          {item.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </nav>
        <div className="topnav-actions">
          <LanguageSwitcher languages={languages} initialLocale={locale} transparent={transparentOverlay || dark} />
          <Link href="/partnership" className="nav-cta">
            {ctaLabel}
          </Link>
        </div>
      </div>
    </header>
  );
}
