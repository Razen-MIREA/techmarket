import { useShop } from '../context/ShopContext'
import CompareBar from './CompareBar'

// Стек слева внизу: уведомления над панелью сравнения. Новые появляются снизу,
// старые плавно сворачиваются. Нажатие на уведомление закрывает его.
// Список уведомлений — live-область для скринридера; панель сравнения в неё не входит.
export default function Toast() {
  const { toasts, dismissToast } = useShop()

  return (
    <div className="toast-region">
      <div className="toast-list" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div className={`toast-wrap${t.leaving ? ' is-leaving' : ''}`} key={t.id}>
            <div className="toast-wrap__inner">
              <button className="toast" type="button" onClick={() => dismissToast(t.id)} aria-label={`Закрыть: ${t.message}`}>
                {t.message}
              </button>
            </div>
          </div>
        ))}
      </div>
      <CompareBar />
    </div>
  )
}
