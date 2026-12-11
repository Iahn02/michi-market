import { fallbackImage } from '../utils/format'

export default function Avatar ({ user, large = false }) {
  const className = `avatar ${large ? 'avatar-lg' : ''}`
  return (
    <img className={className} src={user.picture_url || '/images/sin-imagen.svg'} alt={`Foto de ${user.name}`} onError={fallbackImage} />
  )
}
