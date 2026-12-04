/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { Square, Volume2 } from 'lucide-react'
import { useEffect, useState } from 'react'

const synthese = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null

export function LecteurNotice({ texte }: { texte: string }) {
  const [enLecture, setEnLecture] = useState(false)

  useEffect(() => () => synthese?.cancel(), [])

  if (!synthese) return null
  const synth = synthese

  function basculer() {
    if (enLecture) {
      synth.cancel()
      setEnLecture(false)
      return
    }
    const enonce = new SpeechSynthesisUtterance(texte)
    enonce.lang = 'fr-FR'
    enonce.rate = 0.95
    const voix = synth.getVoices().find((v) => v.lang.startsWith('fr'))
    if (voix) enonce.voice = voix
    enonce.onend = () => setEnLecture(false)
    enonce.onerror = () => setEnLecture(false)
    synth.cancel()
    synth.speak(enonce)
    setEnLecture(true)
  }

  return (
    <button
      type="button"
      onClick={basculer}
      data-lecture={enLecture || undefined}
      className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-controle bg-surface px-4 font-medium hover:border-texte data-lecture:border-accent data-lecture:text-accent"
    >
      {enLecture ? <Square aria-hidden="true" className="size-4" /> : <Volume2 aria-hidden="true" className="size-4" />}
      {enLecture ? 'Arrêter la lecture' : 'Écouter la notice'}
    </button>
  )
}
