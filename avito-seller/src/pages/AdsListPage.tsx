import { useEffect, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getItems } from '../api/items'
import { useFiltersStore } from '../store'
import { CATEGORY_LABELS, type Category } from '../types'
import AdCard from '../components/AdCard'
import Pagination from '../components/Pagination'
import { LoadingState, ErrorState, Button, Input } from '../components/UI'
import styles from './AdsListPage.module.css'

const PAGE_SIZE = 10
const CATEGORIES: Category[] = ['auto', 'real_estate', 'electronics']

export default function AdsListPage() {
  const {
    search, categories, needsRevision, sortColumn, sortDirection,
    page, setSearch, toggleCategory, setNeedsRevision,
    setSortColumn, setSortDirection, setPage, resetFilters,
  } = useFiltersStore()

  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    return () => { abortRef.current?.abort() }
  }, [])

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['items', { search, categories, needsRevision, sortColumn, sortDirection, page }],
    queryFn: ({ signal }) =>
      getItems({
        q: search || undefined,
        categories: categories.length ? categories : undefined,
        needsRevision: needsRevision || undefined,
        sortColumn,
        sortDirection,
        limit: PAGE_SIZE,
        skip: (page - 1) * PAGE_SIZE,
      }, signal),
  })

  const hasFilters = search || categories.length > 0 || needsRevision

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.title}>Мои объявления</h1>
          {data && (
            <p className={styles.count}>
              {data.total} {pluralAds(data.total)}
            </p>
          )}
        </div>
        <div className={styles.controls}>
          <div className={styles.searchWrap}>
            <Input
              placeholder="Поиск по названию..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              icon={
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
              }
            />
          </div>
          <div className={styles.sortRow}>
            <select
              className={styles.sortSelect}
              value={sortColumn}
              onChange={(e) => setSortColumn(e.target.value as 'title' | 'createdAt')}
            >
              <option value="createdAt">По дате</option>
              <option value="title">По названию</option>
            </select>
            <button
              className={styles.dirBtn}
              onClick={() => setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')}
              title={sortDirection === 'asc' ? 'По возрастанию' : 'По убыванию'}
            >
              {sortDirection === 'asc' ? '↑' : '↓'}
            </button>
          </div>
        </div>
      </div>

      <div className={styles.layout}>
        {/* Sidebar */}
        <aside className={styles.sidebar}>
          <div className={styles.sidebarCard}>
            <h2 className={styles.sidebarTitle}>Фильтры</h2>

            <div className={styles.filterGroup}>
              <h3 className={styles.filterLabel}>Категория</h3>
              {CATEGORIES.map((cat) => (
                <label key={cat} className={styles.checkRow}>
                  <input
                    type="checkbox"
                    className={styles.checkbox}
                    checked={categories.includes(cat)}
                    onChange={() => toggleCategory(cat)}
                  />
                  <span>{CATEGORY_LABELS[cat]}</span>
                </label>
              ))}
            </div>

            <div className={styles.filterGroup}>
              <h3 className={styles.filterLabel}>Состояние</h3>
              <label className={styles.checkRow}>
                <input
                  type="checkbox"
                  className={styles.checkbox}
                  checked={needsRevision}
                  onChange={(e) => setNeedsRevision(e.target.checked)}
                />
                <span>Только требующие доработок</span>
              </label>
            </div>

            {hasFilters && (
              <Button variant="ghost" size="sm" onClick={resetFilters} className={styles.resetBtn}>
                ✕ Сбросить фильтры
              </Button>
            )}
          </div>
        </aside>

        {/* Content */}
        <div className={styles.content}>
          {isLoading && <LoadingState />}
          {isError && (
            <ErrorState
              message={(error as Error)?.message || 'Не удалось загрузить объявления'}
              onRetry={() => refetch()}
            />
          )}
          {data && !isLoading && (
            <>
              {data.items.length === 0 ? (
                <div className={styles.empty}>
                  <div className={styles.emptyIcon}>📭</div>
                  <h3>Ничего не найдено</h3>
                  <p>Попробуйте изменить параметры поиска или фильтры</p>
                  {hasFilters && (
                    <Button variant="secondary" size="sm" onClick={resetFilters}>
                      Сбросить фильтры
                    </Button>
                  )}
                </div>
              ) : (
                <>
                  <div className={styles.grid}>
                    {data.items.map((item) => (
                      <AdCard key={item.id} item={item} />
                    ))}
                  </div>
                  <Pagination
                    page={page}
                    total={data.total}
                    pageSize={PAGE_SIZE}
                    onChange={setPage}
                  />
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function pluralAds(n: number) {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod100 >= 11 && mod100 <= 14) return 'объявлений'
  if (mod10 === 1) return 'объявление'
  if (mod10 >= 2 && mod10 <= 4) return 'объявления'
  return 'объявлений'
}
