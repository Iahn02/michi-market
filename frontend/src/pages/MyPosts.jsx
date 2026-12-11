import { useState } from 'react'
import { Button, Modal } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import Loading from '../components/Loading'
import ProductGrid from '../components/ProductGrid'
import usePosts from '../hooks/usePosts'
import { errorMessage } from '../services/api'

export default function MyPosts () {
  const { myPosts, removePost, setError } = usePosts()
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  if (!myPosts) return <Loading />

  const confirmDelete = async () => {
    setDeleting(true)
    try {
      await removePost(toDelete.id)
    } catch (err) {
      setError(errorMessage(err))
    }
    setDeleting(false)
    setToDelete(null)
  }

  const renderActions = (post) => (
    <>
      <Button as={Link} to={`/publicaciones/${post.id}`} size='sm'>Ver</Button>
      <Button as={Link} to={`/publicaciones/${post.id}/editar`} size='sm' variant='outline-primary'>Editar</Button>
      <Button size='sm' variant='outline-danger' onClick={() => setToDelete(post)}>Eliminar</Button>
    </>
  )

  return (
    <>
      <div className='d-flex justify-content-between align-items-center mb-3'>
        <h1 className='h3 mb-0'>Mis publicaciones ({myPosts.length})</h1>
        <Button as={Link} to='/publicar'>+ Nueva publicación</Button>
      </div>

      {myPosts.length === 0
        ? <EmptyState title='Aún no has publicado productos' to='/publicar' action='Publicar el primero' />
        : <ProductGrid posts={myPosts} favorites={false} renderActions={renderActions} />}

      <Modal show={Boolean(toDelete)} onHide={() => setToDelete(null)} centered>
        <Modal.Header closeButton>
          <Modal.Title as='h2' className='h5'>¿Eliminar esta publicación?</Modal.Title>
        </Modal.Header>
        <Modal.Body>«{toDelete?.title}» dejará de verse en la tienda.</Modal.Body>
        <Modal.Footer>
          <Button variant='outline-primary' onClick={() => setToDelete(null)}>Cancelar</Button>
          <Button variant='danger' onClick={confirmDelete} disabled={deleting}>Sí, eliminar</Button>
        </Modal.Footer>
      </Modal>
    </>
  )
}
