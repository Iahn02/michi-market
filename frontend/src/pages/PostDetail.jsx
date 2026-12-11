import { useCallback } from 'react'
import { Badge, Button, Card, Col, Row } from 'react-bootstrap'
import { Link, useParams } from 'react-router-dom'
import Avatar from '../components/Avatar'
import EmptyState from '../components/EmptyState'
import Loading from '../components/Loading'
import useAuth from '../hooks/useAuth'
import usePosts from '../hooks/usePosts'
import useRequest from '../hooks/useRequest'
import { getPost } from '../services/api'
import { capitalize, fallbackImage, formatDate, formatPrice } from '../utils/format'

export default function PostDetail () {
  const { id } = useParams()
  const { user } = useAuth()
  const { favoriteIds, toggleFavorite } = usePosts()
  const loadPost = useCallback(() => getPost(id), [id])
  const { data: post, loading, error } = useRequest(loadPost)

  if (loading) return <Loading />
  if (error) return <EmptyState title={error} to='/tienda' action='Volver a la tienda' />

  const { seller } = post
  const isOwner = seller.id === user.id
  const isFavorite = favoriteIds.has(post.id)
  const phone = seller.phone?.replace(/\D/g, '')

  return (
    <>
      <Link to='/tienda'>‹ Volver a la tienda</Link>
      <Row className='g-4 mt-1'>
        <Col md={6}>
          <img src={post.image_url} alt={post.title} className='img-fluid rounded w-100 card-image' onError={fallbackImage} />
        </Col>
        <Col md={6}>
          <Badge bg='warning' text='dark'>{post.category.name}</Badge>
          <h1 className='h2 mt-2'>{post.title}</h1>
          <div className='price fs-2'>{formatPrice(post.price)}</div>
          <p className='text-secondary small'>
            Estado: {capitalize(post.condition)} · Comuna: {post.comuna} · Publicado: {formatDate(post.created_at)}
          </p>
          <h2 className='h6 fw-bold'>Descripción</h2>
          <p>{post.description}</p>

          {isOwner
            ? <Button as={Link} to={`/publicaciones/${post.id}/editar`} variant='outline-primary'>Editar mi publicación</Button>
            : (
              <>
                <Button variant='outline-primary' onClick={() => toggleFavorite(post.id)}>
                  {isFavorite ? '♥ Quitar de favoritos' : '♡ Agregar a favoritos'}
                </Button>
                <Card body className='mt-3'>
                  <div className='text-secondary small mb-2'>Vendido por</div>
                  <div className='d-flex align-items-center gap-3 mb-3'>
                    <Avatar user={seller} />
                    <div>
                      <div className='fw-bold'>{seller.name}</div>
                      <div className='text-secondary small'>{seller.email}{seller.phone && ` · ${seller.phone}`}</div>
                    </div>
                  </div>
                  <div className='d-flex flex-wrap gap-2'>
                    <Button href={`mailto:${seller.email}?subject=${encodeURIComponent(`Michi Market: ${post.title}`)}`}>
                      Contactar a quien vende
                    </Button>
                    {phone && <Button href={`https://wa.me/${phone}`} target='_blank' rel='noreferrer' variant='success'>WhatsApp</Button>}
                  </div>
                </Card>
              </>
              )}
        </Col>
      </Row>
    </>
  )
}
