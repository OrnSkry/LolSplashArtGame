import { useEffect, useRef, useState } from 'react'
import { pixelate, pixelSizeForAttempt } from '../lib/pixelate'
import { useI18n } from '../i18n/LocaleContext'

export default function GameBoard({ splashUrl, attemptsUsed = 0, maxAttempts = 5, width = 600 }) {
  const { t } = useI18n()
  const canvasRef = useRef(null)
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!splashUrl) return
    const canvas = canvasRef.current
    setLoaded(false)
    setFailed(false)

    const image = new Image()
    image.onload = () => {
      if (!canvas) return
      const ratio = image.naturalHeight / image.naturalWidth
      canvas.width = width
      canvas.height = Math.round(width * ratio)
      pixelate(canvas, image, pixelSizeForAttempt(attemptsUsed, maxAttempts))
      setLoaded(true)
    }
    image.onerror = () => setFailed(true)
    image.src = splashUrl

    return () => {
      image.onload = null
      image.onerror = null
    }
  }, [splashUrl, attemptsUsed, maxAttempts, width])

  return (
    <div className="w-full max-w-[600px]">
      <canvas
        ref={canvasRef}
        className="w-full h-auto rounded-lg border border-slate-700 bg-slate-800"
      />
      {!loaded && !failed && <p className="text-slate-400 mt-2">{t('common.loadingImage')}</p>}
      {failed && <p className="text-red-400 mt-2">{t('common.imageLoadFailed')}</p>}
    </div>
  )
}
