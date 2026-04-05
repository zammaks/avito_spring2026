import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { getItem, updateItem } from '../api/items'
import { generateDescription, improveDescription, getMarketPrice } from '../api/llm'
import type { Category, AutoItemParams, RealEstateItemParams, ElectronicsItemParams, ItemUpdateIn } from '../types'
import { LoadingState, ErrorState, Button, Input, Textarea, Select, Card } from '../components/UI'
import AIChat from '../components/AIChat'
import DiffView from '../components/DiffView'
import styles from './AdEditPage.module.css'

const DRAFT_KEY = (id: string) => `draft_item_${id}`

type FormData = {
  category: Category
  title: string
  description: string
  price: string
  params: Record<string, string>
}

const DEFAULT_FORM: FormData = {
  category: 'electronics',
  title: '',
  description: '',
  price: '',
  params: {},
}

export default function AdEditPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [form, setForm] = useState<FormData>(DEFAULT_FORM)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [aiLoading, setAiLoading] = useState<'desc' | 'price' | null>(null)
  const [aiSuggestion, setAiSuggestion] = useState<{ type: 'desc' | 'price'; text: string } | null>(null)
  const [showDiff, setShowDiff] = useState(false)
  const [originalDesc, setOriginalDesc] = useState('')
  const abortRef = useRef<AbortController | null>(null)

  const { data: item, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['item', id],
    queryFn: ({ signal }) => getItem(id!, signal),
    enabled: !!id,
  })

  // Load from draft or server data
  useEffect(() => {
    if (!item) return
    const draft = localStorage.getItem(DRAFT_KEY(id!))
    if (draft) {
      try {
        const parsed = JSON.parse(draft) as FormData
        setForm(parsed)
      } catch {
        loadFromItem()
      }
    } else {
      loadFromItem()
    }
  }, [item])

  function loadFromItem() {
    if (!item) return
    setForm({
      category: item.category,
      title: item.title,
      description: item.description || '',
      price: String(item.price),
      params: flattenParams(item.params),
    })
    setOriginalDesc(item.description || '')
  }

  // Save draft on change
  useEffect(() => {
    if (!id || form === DEFAULT_FORM) return
    localStorage.setItem(DRAFT_KEY(id), JSON.stringify(form))
  }, [form, id])

  // Abort LLM on unmount
  useEffect(() => {
    return () => { abortRef.current?.abort() }
  }, [])

  const mutation = useMutation({
    mutationFn: (data: ItemUpdateIn) => updateItem(id!, data),
    onSuccess: () => {
      localStorage.removeItem(DRAFT_KEY(id!))
      navigate(`/ads/${id}`)
    },
  })

  function validate(): boolean {
    const errs: Record<string, string> = {}
    if (!form.title.trim()) errs.title = 'Введите название'
    if (!form.category) errs.category = 'Выберите категорию'
    const price = parseFloat(form.price)
    if (!form.price || isNaN(price) || price <= 0) errs.price = 'Укажите корректную цену'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  function handleSubmit() {
    if (!validate()) return
    const data: ItemUpdateIn = {
      category: form.category,
      title: form.title.trim(),
      description: form.description.trim() || undefined,
      price: parseFloat(form.price),
      params: buildParams(form.category, form.params),
    }
    mutation.mutate(data)
  }

  function handleCancel() {
    localStorage.removeItem(DRAFT_KEY(id!))
    navigate(`/ads/${id}`)
  }

  async function handleAiDesc() {
    if (aiLoading) return
    abortRef.current?.abort()
    abortRef.current = new AbortController()
    setAiLoading('desc')
    setAiSuggestion(null)
    setShowDiff(false)
    try {
      const fn = form.description ? improveDescription : generateDescription
      const text = await fn(
        { category: form.category, title: form.title, description: form.description, price: parseFloat(form.price), params: buildParams(form.category, form.params) as any },
        abortRef.current.signal
      )
      setAiSuggestion({ type: 'desc', text: text.trim() })
    } catch (e: any) {
      if (e.name !== 'AbortError') setAiSuggestion({ type: 'desc', text: '⚠ Ошибка: не удалось получить ответ от AI. Проверьте настройки LLM.' })
    } finally {
      setAiLoading(null)
    }
  }

  async function handleAiPrice() {
    if (aiLoading) return
    abortRef.current?.abort()
    abortRef.current = new AbortController()
    setAiLoading('price')
    setAiSuggestion(null)
    try {
      const text = await getMarketPrice(
        { category: form.category, title: form.title, description: form.description, price: parseFloat(form.price), params: buildParams(form.category, form.params) as any },
        abortRef.current.signal
      )
      setAiSuggestion({ type: 'price', text: text.trim() })
    } catch (e: any) {
      if (e.name !== 'AbortError') setAiSuggestion({ type: 'price', text: '⚠ Ошибка: не удалось получить ответ от AI.' })
    } finally {
      setAiLoading(null)
    }
  }

  function applyAiSuggestion() {
    if (!aiSuggestion) return
    if (aiSuggestion.type === 'desc') {
      setForm((f) => ({ ...f, description: aiSuggestion.text }))
    }
    setAiSuggestion(null)
    setShowDiff(false)
  }

  const setField = (key: keyof FormData, value: string) => {
    setForm((f) => ({ ...f, [key]: value }))
    if (errors[key]) setErrors((e) => { const ne = { ...e }; delete ne[key]; return ne })
  }

  const setParam = (key: string, value: string) => {
    setForm((f) => ({ ...f, params: { ...f.params, [key]: value } }))
  }

  if (isLoading) return <LoadingState />
  if (isError) return <ErrorState message={(error as Error)?.message || 'Не удалось загрузить'} onRetry={() => refetch()} />
  if (!item) return null

  const currentItemForAI = {
    category: form.category,
    title: form.title,
    description: form.description,
    price: parseFloat(form.price) || 0,
    params: buildParams(form.category, form.params) as any,
  }

  return (
    <div className={styles.page} style={{ animation: 'fadeIn 0.3s ease' }}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Редактировать объявление</h1>
          <p className={styles.subtitle}>{item.title}</p>
        </div>
        <div className={styles.headerActions}>
          <Button variant="secondary" onClick={handleCancel}>Отменить</Button>
          <Button variant="primary" onClick={handleSubmit} loading={mutation.isPending}>
            Сохранить
          </Button>
        </div>
      </div>

      {mutation.isError && (
        <div className={styles.mutationError}>
          ⚠ Не удалось сохранить: {(mutation.error as Error)?.message}
        </div>
      )}

      <div className={styles.layout}>
        {/* Form */}
        <div className={styles.formCol}>
          <Card className={styles.formCard}>
            <h2 className={styles.sectionTitle}>Основное</h2>
            <div className={styles.formFields}>
              <Select
                label="Категория *"
                value={form.category}
                onChange={(e) => setField('category', e.target.value)}
                error={errors.category}
                options={[
                  { value: 'auto', label: 'Транспорт' },
                  { value: 'real_estate', label: 'Недвижимость' },
                  { value: 'electronics', label: 'Электроника' },
                ]}
              />
              <Input
                label="Название *"
                value={form.title}
                onChange={(e) => setField('title', e.target.value)}
                error={errors.title}
                placeholder="Введите название объявления"
              />
              <Input
                label="Цена (₽) *"
                type="number"
                value={form.price}
                onChange={(e) => setField('price', e.target.value)}
                error={errors.price}
                placeholder="0"
                min="0"
              />
            </div>
          </Card>

          <Card className={styles.formCard}>
            <h2 className={styles.sectionTitle}>Характеристики</h2>
            <div className={styles.formFields}>
              {renderParamFields(form.category, form.params, setParam)}
            </div>
          </Card>

          <Card className={styles.formCard}>
            <div className={styles.descHeader}>
              <h2 className={styles.sectionTitle}>Описание</h2>
              <div className={styles.aiButtons}>
                <Button
                  variant="ghost"
                  size="sm"
                  loading={aiLoading === 'desc'}
                  onClick={handleAiDesc}
                  icon={<span>✦</span>}
                >
                  {form.description ? 'Улучшить описание' : 'Придумать описание'}
                </Button>
              </div>
            </div>
            <Textarea
              value={form.description}
              onChange={(e) => setField('description', e.target.value)}
              placeholder="Опишите товар подробно: состояние, причину продажи, особенности..."
              charCount={form.description.length}
              maxChars={3000}
              style={{ minHeight: 160 }}
            />

            {aiSuggestion?.type === 'desc' && (
              <div className={styles.aiSuggestion}>
                <div className={styles.aiSuggestionHeader}>
                  <span className={styles.aiIcon}>✦ AI предлагает:</span>
                  <div className={styles.aiActions}>
                    {form.description && (
                      <button
                        className={styles.diffBtn}
                        onClick={() => setShowDiff((v) => !v)}
                      >
                        {showDiff ? 'Скрыть сравнение' : 'Сравнить изменения'}
                      </button>
                    )}
                    <Button variant="primary" size="sm" onClick={applyAiSuggestion}>
                      Применить
                    </Button>
                    <button className={styles.dismissBtn} onClick={() => setAiSuggestion(null)}>✕</button>
                  </div>
                </div>
                {showDiff && form.description ? (
                  <DiffView original={form.description} revised={aiSuggestion.text} />
                ) : (
                  <p className={styles.aiText}>{aiSuggestion.text}</p>
                )}
              </div>
            )}
          </Card>

          <Card className={styles.formCard}>
            <div className={styles.descHeader}>
              <h2 className={styles.sectionTitle}>Рыночная цена</h2>
              <Button
                variant="ghost"
                size="sm"
                loading={aiLoading === 'price'}
                onClick={handleAiPrice}
                icon={<span>✦</span>}
              >
                Узнать рыночную цену
              </Button>
            </div>
            {aiSuggestion?.type === 'price' && (
              <div className={styles.aiSuggestion}>
                <span className={styles.aiIcon}>✦ Оценка AI:</span>
                <p className={styles.aiText}>{aiSuggestion.text}</p>
                <button className={styles.dismissBtn} onClick={() => setAiSuggestion(null)}>✕</button>
              </div>
            )}
          </Card>

          <div className={styles.formActions}>
            <Button variant="primary" size="lg" onClick={handleSubmit} loading={mutation.isPending}>
              Сохранить изменения
            </Button>
            <Button variant="secondary" size="lg" onClick={handleCancel}>
              Отменить
            </Button>
          </div>
        </div>

        {/* AI Chat sidebar */}
        <div className={styles.chatCol}>
          <div className={styles.chatSticky}>
            <AIChat item={currentItemForAI} />
          </div>
        </div>
      </div>
    </div>
  )
}

function flattenParams(params: Record<string, unknown> | undefined): Record<string, string> {
  if (!params) return {}
  return Object.fromEntries(
    Object.entries(params)
      .filter(([, v]) => v !== undefined && v !== null)
      .map(([k, v]) => [k, String(v)])
  )
}

function buildParams(category: Category, params: Record<string, string>): object {
  const get = (key: string) => params[key] || undefined
  if (category === 'auto') {
    return {
      brand: get('brand'),
      model: get('model'),
      yearOfManufacture: params.yearOfManufacture ? Number(params.yearOfManufacture) : undefined,
      transmission: get('transmission') as AutoItemParams['transmission'],
      mileage: params.mileage ? Number(params.mileage) : undefined,
      enginePower: params.enginePower ? Number(params.enginePower) : undefined,
    }
  }
  if (category === 'real_estate') {
    return {
      type: get('type') as RealEstateItemParams['type'],
      address: get('address'),
      area: params.area ? Number(params.area) : undefined,
      floor: params.floor ? Number(params.floor) : undefined,
    }
  }
  return {
    type: get('type') as ElectronicsItemParams['type'],
    brand: get('brand'),
    model: get('model'),
    condition: get('condition') as ElectronicsItemParams['condition'],
    color: get('color'),
  }
}

function renderParamFields(
  category: Category,
  params: Record<string, string>,
  setParam: (k: string, v: string) => void
) {
  if (category === 'auto') {
    return (
      <>
        <Input label="Марка" value={params.brand || ''} onChange={(e) => setParam('brand', e.target.value)} placeholder="Toyota" />
        <Input label="Модель" value={params.model || ''} onChange={(e) => setParam('model', e.target.value)} placeholder="Camry" />
        <Input label="Год выпуска" type="number" value={params.yearOfManufacture || ''} onChange={(e) => setParam('yearOfManufacture', e.target.value)} placeholder="2020" />
        <Select
          label="Трансмиссия"
          value={params.transmission || ''}
          onChange={(e) => setParam('transmission', e.target.value)}
          options={[
            { value: '', label: '— Не указано —' },
            { value: 'automatic', label: 'Автомат' },
            { value: 'manual', label: 'Механика' },
          ]}
        />
        <Input label="Пробег (км)" type="number" value={params.mileage || ''} onChange={(e) => setParam('mileage', e.target.value)} placeholder="50000" />
        <Input label="Мощность (л.с.)" type="number" value={params.enginePower || ''} onChange={(e) => setParam('enginePower', e.target.value)} placeholder="150" />
      </>
    )
  }
  if (category === 'real_estate') {
    return (
      <>
        <Select
          label="Тип"
          value={params.type || ''}
          onChange={(e) => setParam('type', e.target.value)}
          options={[
            { value: '', label: '— Не указано —' },
            { value: 'flat', label: 'Квартира' },
            { value: 'house', label: 'Дом' },
            { value: 'room', label: 'Комната' },
          ]}
        />
        <Input label="Адрес" value={params.address || ''} onChange={(e) => setParam('address', e.target.value)} placeholder="ул. Пушкина, д. 10" />
        <Input label="Площадь (м²)" type="number" value={params.area || ''} onChange={(e) => setParam('area', e.target.value)} placeholder="45" />
        <Input label="Этаж" type="number" value={params.floor || ''} onChange={(e) => setParam('floor', e.target.value)} placeholder="3" />
      </>
    )
  }
  return (
    <>
      <Select
        label="Тип устройства"
        value={params.type || ''}
        onChange={(e) => setParam('type', e.target.value)}
        options={[
          { value: '', label: '— Не указано —' },
          { value: 'phone', label: 'Телефон' },
          { value: 'laptop', label: 'Ноутбук' },
          { value: 'misc', label: 'Другое' },
        ]}
      />
      <Input label="Марка" value={params.brand || ''} onChange={(e) => setParam('brand', e.target.value)} placeholder="Apple" />
      <Input label="Модель" value={params.model || ''} onChange={(e) => setParam('model', e.target.value)} placeholder="iPhone 14" />
      <Select
        label="Состояние"
        value={params.condition || ''}
        onChange={(e) => setParam('condition', e.target.value)}
        options={[
          { value: '', label: '— Не указано —' },
          { value: 'new', label: 'Новое' },
          { value: 'used', label: 'Б/у' },
        ]}
      />
      <Input label="Цвет" value={params.color || ''} onChange={(e) => setParam('color', e.target.value)} placeholder="Чёрный" />
    </>
  )
}
