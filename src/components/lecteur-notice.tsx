import { Square, Volume2 } from 'lucide-react'
import { useEffect, useState } from 'react'

/** Reads a text aloud with the device's own speech synthesis: offline, no AI, nothing sent. */
export function LecteurNotice({ texte }: { texte: string }) {
  const [disponible, setDisponible] = useState(false)
  const [enLecture, setEnLecture] = useState(false)

  useEffect(() => {
    setDisponible('speechSynthesis' in window)
    return () => window.speechSynthesis?.cancel()
  }, [])

  // Stop reading when the text changes (navigation to another exhibit).
  useEffect(() => {
    window.speechSynthesis?.cancel()
    setEnLecture(false)
  }, [texte])

  if (!disponible) return null

  function basculer() {
    const synth = window.speechSynthesis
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
      className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-controle bg-vitrine px-4 font-medium hover:border-encre data-lecture:border-klein data-lecture:text-klein"
    >
      {enLecture ? <Square aria-hidden="true" className="size-4" /> : <Volume2 aria-hidden="true" className="size-4" />}
      {enLecture ? 'Arrêter la lecture' : 'Écouter la notice'}
    </button>
  )
}
