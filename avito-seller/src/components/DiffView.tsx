import styles from './DiffView.module.css'

interface Props {
  original: string
  revised: string
}

// Simple word-level diff
function computeDiff(original: string, revised: string) {
  const origWords = original.split(/(\s+)/)
  const revWords = revised.split(/(\s+)/)

  // LCS-based simple diff
  const m = origWords.length
  const n = revWords.length
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0))

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (origWords[i - 1] === revWords[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1])
      }
    }
  }

  const result: { type: 'same' | 'add' | 'remove'; text: string }[] = []
  let i = m, j = n
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && origWords[i - 1] === revWords[j - 1]) {
      result.unshift({ type: 'same', text: origWords[i - 1] })
      i--; j--
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      result.unshift({ type: 'add', text: revWords[j - 1] })
      j--
    } else {
      result.unshift({ type: 'remove', text: origWords[i - 1] })
      i--
    }
  }

  return result
}

export default function DiffView({ original, revised }: Props) {
  const diff = computeDiff(original, revised)

  return (
    <div className={styles.container}>
      <div className={styles.labels}>
        <span className={styles.labelRemove}>Было</span>
        <span className={styles.labelAdd}>Стало</span>
      </div>
      <div className={styles.diffText}>
        {diff.map((chunk, i) => {
          if (chunk.type === 'same') {
            return <span key={i}>{chunk.text}</span>
          }
          if (chunk.type === 'add') {
            return <mark key={i} className={styles.add}>{chunk.text}</mark>
          }
          return <mark key={i} className={styles.remove}>{chunk.text}</mark>
        })}
      </div>
    </div>
  )
}
