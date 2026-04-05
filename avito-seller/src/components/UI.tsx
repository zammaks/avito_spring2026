import React from 'react'
import styles from './UI.module.css'

/* ===== Spinner ===== */
export function Spinner({ size = 24 }: { size?: number }) {
  return (
    <div className={styles.spinner} style={{ width: size, height: size }} />
  )
}

/* ===== LoadingState ===== */
export function LoadingState({ text = 'Загрузка...' }: { text?: string }) {
  return (
    <div className={styles.loadingState}>
      <Spinner size={32} />
      <p>{text}</p>
    </div>
  )
}

/* ===== ErrorState ===== */
export function ErrorState({
  message,
  onRetry,
}: {
  message: string
  onRetry?: () => void
}) {
  return (
    <div className={styles.errorState}>
      <div className={styles.errorIcon}>!</div>
      <h3>Произошла ошибка</h3>
      <p>{message}</p>
      {onRetry && (
        <button className={styles.retryBtn} onClick={onRetry}>
          Попробовать снова
        </button>
      )}
    </div>
  )
}

/* ===== Badge ===== */
export function Badge({
  children,
  variant = 'default',
}: {
  children: React.ReactNode
  variant?: 'default' | 'warning' | 'success' | 'error' | 'primary'
}) {
  return <span className={`${styles.badge} ${styles[`badge--${variant}`]}`}>{children}</span>
}

/* ===== Button ===== */
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  icon?: React.ReactNode
}

export function Button({
  children,
  variant = 'secondary',
  size = 'md',
  loading = false,
  icon,
  disabled,
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      className={`${styles.btn} ${styles[`btn--${variant}`]} ${styles[`btn--${size}`]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Spinner size={16} /> : icon}
      {children}
    </button>
  )
}

/* ===== Input ===== */
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  icon?: React.ReactNode
}

export function Input({ label, error, hint, icon, className = '', id, ...props }: InputProps) {
  const inputId = id || label?.toLowerCase().replace(/\s/g, '-')
  return (
    <div className={styles.field}>
      {label && <label className={styles.label} htmlFor={inputId}>{label}</label>}
      <div className={styles.inputWrap}>
        {icon && <span className={styles.inputIcon}>{icon}</span>}
        <input
          id={inputId}
          className={`${styles.input} ${icon ? styles.inputWithIcon : ''} ${error ? styles.inputError : ''} ${className}`}
          {...props}
        />
      </div>
      {error && <p className={styles.fieldError}>{error}</p>}
      {hint && !error && <p className={styles.fieldHint}>{hint}</p>}
    </div>
  )
}

/* ===== Textarea ===== */
interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  hint?: string
  charCount?: number
  maxChars?: number
}

export function Textarea({
  label,
  error,
  hint,
  charCount,
  maxChars,
  className = '',
  id,
  ...props
}: TextareaProps) {
  const inputId = id || label?.toLowerCase().replace(/\s/g, '-')
  return (
    <div className={styles.field}>
      {label && (
        <div className={styles.labelRow}>
          <label className={styles.label} htmlFor={inputId}>{label}</label>
          {maxChars !== undefined && charCount !== undefined && (
            <span className={`${styles.charCount} ${charCount > maxChars ? styles.charCountOver : ''}`}>
              {charCount} / {maxChars}
            </span>
          )}
        </div>
      )}
      <textarea
        id={inputId}
        className={`${styles.textarea} ${error ? styles.inputError : ''} ${className}`}
        {...props}
      />
      {error && <p className={styles.fieldError}>{error}</p>}
      {hint && !error && <p className={styles.fieldHint}>{hint}</p>}
    </div>
  )
}

/* ===== Select ===== */
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  options: { value: string; label: string }[]
}

export function Select({ label, error, options, className = '', id, ...props }: SelectProps) {
  const inputId = id || label?.toLowerCase().replace(/\s/g, '-')
  return (
    <div className={styles.field}>
      {label && <label className={styles.label} htmlFor={inputId}>{label}</label>}
      <select
        id={inputId}
        className={`${styles.select} ${error ? styles.inputError : ''} ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className={styles.fieldError}>{error}</p>}
    </div>
  )
}

/* ===== Card ===== */
export function Card({
  children,
  className = '',
}: {
  children: React.ReactNode
  className?: string
}) {
  return <div className={`${styles.card} ${className}`}>{children}</div>
}
