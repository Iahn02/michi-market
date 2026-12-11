const money = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' })

export const formatPrice = (value) => money.format(value || 0)
export const formatDate = (iso, options) => new Date(iso).toLocaleDateString('es-CL', options)
export const capitalize = (text) => text ? text[0].toUpperCase() + text.slice(1) : ''

export const fallbackImage = (event) => {
  event.currentTarget.onerror = null
  event.currentTarget.src = '/images/sin-imagen.svg'
}
