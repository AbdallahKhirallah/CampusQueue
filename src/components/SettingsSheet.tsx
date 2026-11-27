import { useState } from 'react'
import type { Settings } from '../state/context'
import { useApp } from '../state/context'
import { EstimatesSheet } from './EstimatesSheet'
import { BottomSheet } from './Overlay'

/** Two-option switch styled like the prototype: "EN | FR" with the choice underlined. */
function Choice<V extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: V
  options: { v: V; label: string }[]
  onChange: (v: V) => void
  label: string
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex items-center text-[17px]">
      {options.map((o, i) => (
        <span key={o.v} className="flex items-center">
          {i > 0 && <span className="mx-3 h-6 w-px bg-neutral-800" />}
          <button
            role="radio"
            aria-checked={value === o.v}
            onClick={() => onChange(o.v)}
            className={`min-w-10 px-1 ${value === o.v ? 'font-medium text-neutral-900 underline underline-offset-4' : 'text-neutral-500'}`}
          >
            {o.label}
          </button>
        </span>
      ))}
    </div>
  )
}

export function SettingsSheet({ onClose }: { onClose: () => void }) {
  const { settings, saveSettings, t, showToast } = useApp()
  const [draft, setDraft] = useState<Settings>(settings)
  const [aboutOpen, setAboutOpen] = useState(false)

  const save = () => {
    saveSettings(draft)
    onClose()
    // Toast in the newly chosen language.
    showToast(draft.lang === 'fr' ? 'Paramètres enregistrés' : 'Settings saved')
  }

  return (
    <BottomSheet onClose={onClose} label={t('settings')}>
      <div className="mb-2 h-[3px] w-7 rounded bg-neutral-900" aria-hidden />
      <h2 className="mb-3 text-[28px] font-semibold">{t('settings')}</h2>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[17px] text-neutral-500">{t('changeLanguage')}</span>
          <Choice
            label={t('changeLanguage')}
            value={draft.lang}
            onChange={(lang) => setDraft({ ...draft, lang })}
            options={[{ v: 'en', label: 'EN' }, { v: 'fr', label: 'FR' }]}
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[17px] text-neutral-500">{t('defaultCampus')}</span>
          <Choice
            label={t('defaultCampus')}
            value={draft.defaultCampus}
            onChange={(defaultCampus) => setDraft({ ...draft, defaultCampus })}
            options={[{ v: 'SGW', label: 'SGW' }, { v: 'LOY', label: 'Loyola' }]}
          />
        </div>
        <button onClick={() => setAboutOpen(true)} className="text-[17px] text-brand-tab underline underline-offset-2">
          {t('aboutEstimates')}
        </button>
      </div>
      <div className="mt-5 flex items-center justify-end gap-4">
        <button onClick={onClose} className="px-3 py-2 text-[17px] text-neutral-700">
          {t('cancel')}
        </button>
        <button
          onClick={save}
          className="rounded-md border border-neutral-400 bg-neutral-200 px-4 py-2 text-[17px] shadow-sm active:bg-neutral-300"
        >
          {t('save')}
        </button>
      </div>
      {aboutOpen && <EstimatesSheet onClose={() => setAboutOpen(false)} />}
    </BottomSheet>
  )
}
