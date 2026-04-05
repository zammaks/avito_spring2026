import { Link } from 'react-router-dom'
import { Badge } from './UI'
import { CATEGORY_LABELS } from '../types'
import type { ItemListEntry } from '../types'
import styles from './AdCard.module.css'

const CATEGORY_COLORS: Record<string, string> = {
  auto: '#f97316',
  real_estate: '#8b5cf6',
  electronics: '#3b82f6',
}

const PLACEHOLDER_IMAGES: Record<string, string> = {
  auto: `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='200' viewBox='0 0 300 200'><rect fill='%23fef3e8' width='300' height='200'/><text x='150' y='110' text-anchor='middle' font-size='64'>🚗</text></svg>`,
  real_estate: `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='200' viewBox='0 0 300 200'><rect fill='%23f3e8ff' width='300' height='200'/><text x='150' y='110' text-anchor='middle' font-size='64'>🏠</text></svg>`,
  electronics: `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='200' viewBox='0 0 300 200'><rect fill='%23e8f0ff' width='300' height='200'/><text x='150' y='110' text-anchor='middle' font-size='64'>📱</text></svg>`,
}

function formatPrice(price: number) {
  return new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(price)
}

export default function AdCard({ item }: { item: ItemListEntry }) {
  return (
    <Link to={`/ads/${item.id}`} className={styles.card}>
      <div className={styles.imageWrap}>
        <img
          src={PLACEHOLDER_IMAGES[item.category]}
          alt={item.title}
          className={styles.image}
        />
        <span
          className={styles.categoryBadge}
          style={{ background: CATEGORY_COLORS[item.category] + '22', color: CATEGORY_COLORS[item.category] }}
        >
          {CATEGORY_LABELS[item.category]}
        </span>
      </div>
      <div className={styles.body}>
        <h3 className={styles.title}>{item.title}</h3>
        <div className={styles.footer}>
          <span className={styles.price}>{formatPrice(item.price)}</span>
          {item.needsRevision && (
            <Badge variant="warning">⚠ Требует доработок</Badge>
          )}
        </div>
      </div>
    </Link>
  )
}
