import styles from './Pagination.module.css'

interface Props {
  page: number
  total: number
  pageSize: number
  onChange: (page: number) => void
}

export default function Pagination({ page, total, pageSize, onChange }: Props) {
  const totalPages = Math.ceil(total / pageSize)
  if (totalPages <= 1) return null

  const pages: (number | '...')[] = []
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= page - 1 && i <= page + 1)) {
      pages.push(i)
    } else if (pages[pages.length - 1] !== '...') {
      pages.push('...')
    }
  }

  return (
    <div className={styles.pagination}>
      <button
        className={styles.btn}
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
      >
        ← Назад
      </button>
      <div className={styles.pages}>
        {pages.map((p, i) =>
          p === '...' ? (
            <span key={`dots-${i}`} className={styles.dots}>…</span>
          ) : (
            <button
              key={p}
              className={`${styles.page} ${p === page ? styles.pageActive : ''}`}
              onClick={() => onChange(p as number)}
            >
              {p}
            </button>
          )
        )}
      </div>
      <button
        className={styles.btn}
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
      >
        Вперёд →
      </button>
    </div>
  )
}
