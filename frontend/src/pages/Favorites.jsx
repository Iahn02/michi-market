import EmptyState from '../components/EmptyState'
import Loading from '../components/Loading'
import ProductGrid from '../components/ProductGrid'
import usePosts from '../hooks/usePosts'

export default function Favorites () {
  const { favorites } = usePosts()

  if (!favorites) return <Loading />

  return (
    <>
      <h1 className='h3 mb-3'>Mis favoritos ({favorites.length})</h1>
      {favorites.length === 0
        ? <EmptyState title='Aún no tienes favoritos' to='/tienda' action='Ir a la tienda' />
        : <ProductGrid posts={favorites} />}
    </>
  )
}
