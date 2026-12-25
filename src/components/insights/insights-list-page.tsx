import Link from 'next/link';

import { InsightSmartLink } from '@/components/insights/insight-smart-link';
import { CtaStrip } from '@/components/shared/cta-strip';
import { ListPageHero } from '@/components/shared/list-page-hero';
import {
  formatInsightMeta,
  insightsListHref,
  type InsightsHero,
} from '@/lib/insights';
import type { CtaBlock } from '@/lib/storefront-types';
import type {
  StorefrontInsightBoardCount,
  StorefrontInsightListItem,
  StorefrontInsightRelatedItem,
  StorefrontInsightsBoardCountsResponse,
  StorefrontInsightsListResponse,
} from '@/lib/storefront-insights-api';
import type { StorefrontListHeroBoard } from '@/lib/storefront-website-config-api';

type InsightsListCopy = {
  breadcrumbHome: string;
  breadcrumbCurrent: string;
  allLabel: string;
  featuredLabel: string;
  previousPage: string;
  nextPage: string;
  pastHighlights: string;
};

type InsightsListPageProps = {
  list: StorefrontInsightsListResponse;
  boardCounts: StorefrontInsightsBoardCountsResponse;
  randomItems: StorefrontInsightRelatedItem[];
  category?: string | null;
  activeBoard?: StorefrontInsightBoardCount | null;
  page: number;
  insightsHero: InsightsHero;
  heroBoard: StorefrontListHeroBoard;
  listCopy: InsightsListCopy;
  insightsCta: CtaBlock;
};

function InsightsHeroText({
  insightsHero,
  title,
  lead,
}: {
  insightsHero: InsightsHero;
  title: string;
  lead?: string;
}) {
  return (
    <div className="page-title insights-list-hero-title">
      <div className="pt-eyebrow eyebrow">{insightsHero.eyebrow}</div>
      <h1>
        {title}
      </h1>
      {lead ? <p>{lead}</p> : null}
    </div>
  );
}

function FeaturedCard({ item, featuredLabel }: { item: StorefrontInsightListItem; featuredLabel: string }) {
  return (
    <div className="featured">
      <div className="featured-img">
        {item.coverImage ? (
          <img src={item.coverImage} alt={item.title} />
        ) : (
          <div style={{ width: '100%', height: '100%', background: 'var(--border-soft)' }} />
        )}
      </div>
      <div>
        <div className="f-tag">
          {item.boardName} · {featuredLabel}
        </div>
        <h2>
          <InsightSmartLink item={item}>{item.title}</InsightSmartLink>
        </h2>
        {item.summary ? <p className="f-desc">{item.summary}</p> : null}
        <div className="f-meta">{formatInsightMeta(item.createdAt ?? item.publishedAt, item.author)}</div>
      </div>
    </div>
  );
}

function ArticleCard({ item }: { item: StorefrontInsightListItem }) {
  return (
    <InsightSmartLink item={item} className="art-card">
      <div className="ac-img">
        {item.coverImage ? (
          <img src={item.coverImage} alt={item.title} />
        ) : (
          <div style={{ width: '100%', height: '100%', background: 'var(--border-soft)' }} />
        )}
      </div>
      <div className="ac-tag">{item.boardName}</div>
      <h3>{item.title}</h3>
      {item.summary ? <p className="ac-desc">{item.summary}</p> : null}
      <div className="ac-date">{formatInsightMeta(item.createdAt ?? item.publishedAt, item.author)}</div>
    </InsightSmartLink>
  );
}

function insightsListTotalPages(total: number, pageSize: number) {
  if (total <= 0) return 1;
  if (total <= pageSize + 1) return 1;
  return 1 + Math.ceil((total - pageSize - 1) / pageSize);
}

function Pagination({
  page,
  pageSize,
  total,
  totalPages: totalPagesFromApi,
  category,
  previousPage,
  nextPage,
}: {
  page: number;
  pageSize: number;
  total: number;
  totalPages?: number;
  category?: string | null;
  previousPage: string;
  nextPage: string;
}) {
  const totalPages = Math.max(
    1,
    totalPagesFromApi ?? insightsListTotalPages(total, pageSize),
  );
  if (totalPages <= 1) return null;

  const pages: Array<number | 'dots'> = [];
  for (let i = 1; i <= totalPages; i += 1) {
    if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== 'dots') {
      pages.push('dots');
    }
  }

  return (
    <div className="pagination">
      {page > 1 ? (
        <Link href={insightsListHref({ category, page: page - 1 })} className="pg-arrow">
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
          {previousPage}
        </Link>
      ) : (
        <span className="pg-arrow" style={{ opacity: 0.4, pointerEvents: 'none' }}>
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
          {previousPage}
        </span>
      )}

      {pages.map((entry, index) =>
        entry === 'dots' ? (
          <span key={`dots-${index}`} className="pg-dots">
            …
          </span>
        ) : (
          <Link
            key={entry}
            href={insightsListHref({ category, page: entry })}
            className={entry === page ? 'pg-active' : undefined}
          >
            {entry}
          </Link>
        ),
      )}

      {page < totalPages ? (
        <Link href={insightsListHref({ category, page: page + 1 })} className="pg-arrow">
          {nextPage}
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </Link>
      ) : (
        <span className="pg-arrow" style={{ opacity: 0.4, pointerEvents: 'none' }}>
          {nextPage}
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </span>
      )}
    </div>
  );
}

export function InsightsListPage({
  list,
  boardCounts,
  randomItems,
  category,
  activeBoard,
  page,
  insightsHero,
  heroBoard,
  listCopy,
  insightsCta,
}: InsightsListPageProps) {
  const featured = page === 1 && list.items.length ? list.items[0] : null;
  const gridItems =
    page === 1 && featured ? list.items.slice(1) : list.items;

  return (
    <>
      <div className="breadcrumb container">
        <Link href="/">{listCopy.breadcrumbHome}</Link>
        <span>/</span>
        {activeBoard ? (
          <>
            <Link href="/insights">{listCopy.breadcrumbCurrent}</Link>
            <span>/</span>
            <span style={{ color: 'var(--fg)' }}>{activeBoard.name}</span>
          </>
        ) : (
          <span style={{ color: 'var(--fg)' }}>{listCopy.breadcrumbCurrent}</span>
        )}
      </div>

      <ListPageHero
        board={heroBoard}
        className="insights-list-split-hero"
      >
        <InsightsHeroText
          insightsHero={insightsHero}
          title={activeBoard?.name ?? insightsHero.titleLine1}
          lead={activeBoard ? activeBoard.description || undefined : insightsHero.lead}
        />
      </ListPageHero>

      <div className={`container${activeBoard ? ' insights-category-body' : ''}`}>
        {!activeBoard ? (
          <div className="cat-filter">
            <Link
              href={insightsListHref()}
              className={`cat-btn${!category ? ' active' : ''}`}
            >
              {listCopy.allLabel} <span className="cat-count">{boardCounts.total}</span>
            </Link>
            {boardCounts.boards.map((board) => (
              <Link
                key={board.boardKey}
                href={insightsListHref({ category: board.boardKey })}
                className={`cat-btn${category === board.boardKey ? ' active' : ''}`}
              >
                {board.name} <span className="cat-count">{board.count}</span>
              </Link>
            ))}
          </div>
        ) : null}

        {featured ? <FeaturedCard item={featured} featuredLabel={listCopy.featuredLabel} /> : null}

        <div className="article-grid" data-od-id="listing">
          {gridItems.map((item) => (
            <ArticleCard key={item.id} item={item} />
          ))}
        </div>

        <Pagination
          page={page}
          pageSize={list.pageSize}
          total={list.total}
          totalPages={list.totalPages}
          category={category}
          previousPage={listCopy.previousPage}
          nextPage={listCopy.nextPage}
        />

        {randomItems.length ? (
          <div className="compact-section">
            <h2>{listCopy.pastHighlights}</h2>
            {randomItems.map((item) => (
              <div key={item.id} className="compact-row">
                <div className="cr-date">{formatInsightMeta(item.createdAt, null)}</div>
                <h4>
                  <InsightSmartLink item={item}>{item.title}</InsightSmartLink>
                </h4>
                <div className="cr-tag">{item.boardName}</div>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <CtaStrip {...insightsCta} />
    </>
  );
}
