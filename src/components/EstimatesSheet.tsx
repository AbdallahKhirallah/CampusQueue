import { useApp } from '../state/context'
import { BottomSheet } from './Overlay'

export function EstimatesSheet({ onClose }: { onClose: () => void }) {
  const { t } = useApp()
  return (
    <BottomSheet onClose={onClose} label={t('estimatesTitle')}>
      <h2 className="mb-3 text-2xl font-semibold">{t('estimatesTitle')}</h2>
      <div className="space-y-3 text-[15px] leading-relaxed text-neutral-700">
        <p>{t('estimatesP1')}</p>
        <p>{t('estimatesP2')}</p>
        <p>{t('estimatesP3')}</p>
      </div>
      <button onClick={onClose} className="mt-6 w-full rounded-lg bg-brand py-3 font-medium text-white active:bg-brand-dark">
        {t('gotIt')}
      </button>
    </BottomSheet>
  )
}
