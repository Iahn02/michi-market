import { Button, Card } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { capitalize, fallbackImage, formatPrice } from '../utils/format'

// Tarjeta reutilizada en la galería, favoritos, mis publicaciones y la vista previa
export default function ProductCard ({ post, isFavorite, onToggleFavorite, children }) {
  return (
    <Card className='h-100'>
      <Card.Img variant='top' className='card-image' src={post.image_url || '/images/sin-imagen.svg'} alt={post.title} onError={fallbackImage} />
      <Card.Body className='d-flex flex-column'>
        <Card.Title as='h2' className='h6'>{post.title}</Card.Title>
        <div className='price fs-5'>{formatPrice(post.price)}</div>
        <div className='text-secondary small mb-3'>{capitalize(post.condition)} · {post.comuna}</div>
        <div className='d-flex align-items-center gap-2 mt-auto'>
          {children ?? <Button as={Link} to={`/publicaciones/${post.id}`} size='sm'>Ver detalle</Button>}
          {onToggleFavorite && (
            <Button
              variant='link'
              className='heart ms-auto p-0'
              aria-pressed={isFavorite}
              aria-label={isFavorite ? `Quitar ${post.title} de favoritos` : `Agregar ${post.title} a favoritos`}
              onClick={() => onToggleFavorite(post.id)}
            >
              {isFavorite ? '♥' : '♡'}
            </Button>
          )}
        </div>
      </Card.Body>
    </Card>
  )
}
