import { Col, Row } from 'react-bootstrap'
import usePosts from '../hooks/usePosts'
import ProductCard from './ProductCard'

export default function ProductGrid ({ posts, columns = 4, favorites = true, renderActions }) {
  const { favoriteIds, toggleFavorite } = usePosts()

  return (
    <Row xs={1} sm={2} lg={columns} className='g-3'>
      {posts.map((post) => (
        <Col key={post.id}>
          <ProductCard
            post={post}
            isFavorite={favoriteIds.has(post.id)}
            onToggleFavorite={favorites ? toggleFavorite : undefined}
          >
            {renderActions?.(post)}
          </ProductCard>
        </Col>
      ))}
    </Row>
  )
}
