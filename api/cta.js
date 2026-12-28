// Only count button positions. Never log visitor data, URLs or ad parameters.
const positions = new Set(['inicio','resumen','pasos','barra','cierre'])
module.exports = function (req, res) {
  res.setHeader('Cache-Control','no-store')
  if (req.method !== 'POST') return res.status(405).end()
  if (req.headers['sec-fetch-site'] === 'cross-site') return res.status(403).end()
  const {pos} = req.query
  if (!positions.has(pos)) return res.status(400).end()
  console.log('clic_checkout_' + pos)
  res.status(204).end()
}
