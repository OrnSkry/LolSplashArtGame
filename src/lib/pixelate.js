// Dessine `image` sur `canvas` en le pixelisant : downscale sur un canvas
// offscreen puis remise à l'échelle sans lissage (imageSmoothingEnabled = false).
export function pixelate(canvas, image, pixelSize = 1) {
  const ctx = canvas.getContext('2d')
  const { width, height } = canvas
  const factor = Math.max(1, pixelSize)
  const smallWidth = Math.max(1, Math.round(width / factor))
  const smallHeight = Math.max(1, Math.round(height / factor))

  const offscreen = document.createElement('canvas')
  offscreen.width = smallWidth
  offscreen.height = smallHeight
  offscreen.getContext('2d').drawImage(image, 0, 0, smallWidth, smallHeight)

  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, width, height)
  ctx.drawImage(offscreen, 0, 0, smallWidth, smallHeight, 0, 0, width, height)
}

// Convertit le nombre de tentatives déjà ratées en taille de bloc de pixel :
// plus il y a d'échecs, plus le bloc rétrécit (image plus nette).
export function pixelSizeForAttempt(
  attemptsUsed,
  maxAttempts = 5,
  { maxPixelSize = 40, minPixelSize = 2 } = {},
) {
  const clamped = Math.min(Math.max(attemptsUsed, 0), maxAttempts)
  const t = clamped / maxAttempts
  return Math.round(maxPixelSize - t * (maxPixelSize - minPixelSize))
}
