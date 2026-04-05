import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getItem } from '../api/items'
import { CATEGORY_LABELS } from '../types'
import { LoadingState, ErrorState, Button, Badge, Card } from '../components/UI'
import styles from './AdViewPage.module.css'

const PLACEHOLDER_IMAGES: Record<string, string> = {
  auto: `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='400' viewBox='0 0 600 400'><rect fill='%23fef3e8' width='600' height='400'/><text x='300' y='210' text-anchor='middle' font-size='120'>🚗</text></svg>`,
  real_estate: `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='400' viewBox='0 0 600 400'><rect fill='%23f3e8ff' width='600' height='400'/><text x='300' y='210' text-anchor='middle' font-size='120'>🏠</text></svg>`,
  electronics: `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='400' viewBox='0 0 600 400'><rect fill='%23e8f0ff' width='600' height='400'/><text x='300' y='210' text-anchor='middle' font-size='120'>📱</text></svg>`,
}

function formatPrice(price: number) {
  return new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(price)
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('ru-RU', { year: 'numeric', month: 'long', day: 'numeric' })
}

const PARAM_LABELS: Record<string, string> = {
  brand: 'Марка',
  model: 'Модель',
  yearOfManufacture: 'Год выпуска',
  transmission: 'Трансмиссия',
  mileage: 'Пробег (км)',
  enginePower: 'Мощность (л.с.)',
  type: 'Тип',
  address: 'Адрес',
  area: 'Площадь (м²)',
  floor: 'Этаж',
  condition: 'Состояние',
  color: 'Цвет',
}

const TRANSMISSION_LABELS: Record<string, string> = { automatic: 'Автомат', manual: 'Механика' }
const CONDITION_LABELS: Record<string, string> = { new: 'Новое', used: 'Б/у' }
const ESTATE_TYPE_LABELS: Record<string, string> = { flat: 'Квартира', house: 'Дом', room: 'Комната' }
const ELEC_TYPE_LABELS: Record<string, string> = { phone: 'Телефон', laptop: 'Ноутбук', misc: 'Другое' }

function formatParamValue(key: string, value: unknown): string {
  if (key === 'transmission') return TRANSMISSION_LABELS[value as string] || String(value)
  if (key === 'condition') return CONDITION_LABELS[value as string] || String(value)
  if (key === 'type') {
    return ESTATE_TYPE_LABELS[value as string] || ELEC_TYPE_LABELS[value as string] || String(value)
  }
  return String(value)
}

export default function AdViewPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data: item, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['item', id],
    queryFn: ({ signal }) => getItem(id!, signal),
    enabled: !!id,
  })

  if (isLoading) return <LoadingState />
  if (isError) return <ErrorState message={(error as Error)?.message || 'Не удалось загрузить объявление'} onRetry={() => refetch()} />
  if (!item) return null

  const emptyFields = getEmptyFields(item)

  return (
    <div className={styles.page} style={{ animation: 'fadeIn 0.3s ease' }}>
      {/* Breadcrumb */}
      <nav className={styles.breadcrumb}>
        <Link to="/ads" className={styles.breadcrumbLink}>← Мои объявления</Link>
        <span className={styles.breadcrumbSep}>/</span>
        <span className={styles.breadcrumbCurrent}>{item.title}</span>
      </nav>

      <div className={styles.layout}>
        {/* Left column */}
        <div className={styles.left}>
          <div className={styles.imageCard}>
            <img
              src={PLACEHOLDER_IMAGES[item.category]}
              alt={item.title}
              className={styles.image}
            />
          </div>

          {item.needsRevision && (
            <Card className={styles.revisionCard}>
              <div className={styles.revisionHeader}>
                <span className={styles.revisionIcon}>⚠️</span>
                <h3>Требуются доработки</h3>
              </div>
              <p className={styles.revisionText}>
                Заполните все поля для лучшей видимости объявления:
              </p>
              <ul className={styles.revisionList}>
                {emptyFields.map((f) => (
                  <li key={f}>— {f}</li>
                ))}
              </ul>
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate(`/ads/${id}/edit`)}
              >
                Заполнить сейчас
              </Button>
            </Card>
          )}
        </div>

        {/* Right column */}
        <div className={styles.right}>
          <Card className={styles.mainCard}>
            <div className={styles.cardHeader}>
              <Badge variant="default">{CATEGORY_LABELS[item.category]}</Badge>
              {item.needsRevision && <Badge variant="warning">⚠ Требует доработок</Badge>}
            </div>
            <h1 className={styles.title}>{item.title}</h1>
            <p className={styles.price}>{formatPrice(item.price)}</p>
            {item.createdAt && (
              <p className={styles.date}>Опубликовано: {formatDate(item.createdAt)}</p>
            )}
          </Card>

          {item.params && Object.keys(item.params).length > 0 && (
            <Card className={styles.paramsCard}>
              <h2 className={styles.sectionTitle}>Характеристики</h2>
              <div className={styles.paramsGrid}>
                {Object.entries(item.params).map(([key, value]) =>
                  value !== undefined && value !== null && value !== '' ? (
                    <div key={key} className={styles.paramRow}>
                      <span className={styles.paramLabel}>{PARAM_LABELS[key] || key}</span>
                      <span className={styles.paramValue}>{formatParamValue(key, value)}</span>
                    </div>
                  ) : null
                )}
              </div>
            </Card>
          )}

          {item.description ? (
            <Card className={styles.descCard}>
              <h2 className={styles.sectionTitle}>Описание</h2>
              <p className={styles.description}>{item.description}</p>
            </Card>
          ) : (
            <Card className={styles.descCard}>
              <h2 className={styles.sectionTitle}>Описание</h2>
              <p className={styles.noDesc}>Описание не заполнено</p>
            </Card>
          )}

          <div className={styles.actions}>
            <Button variant="primary" size="lg" onClick={() => navigate(`/ads/${id}/edit`)}>
              ✏️ Редактировать
            </Button>
            <Button variant="secondary" size="lg" onClick={() => navigate('/ads')}>
              ← К списку
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function getEmptyFields(item: ReturnType<typeof Object.assign>): string[] {
  const fields: string[] = []
  if (!item.description) fields.push('Описание')
  if (item.params) {
    Object.entries(item.params).forEach(([key, val]) => {
      if (val === undefined || val === null || val === '') {
        fields.push(PARAM_LABELS[key] || key)
      }
    })
  }
  return fields
}
