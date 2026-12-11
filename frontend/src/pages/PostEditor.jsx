import { useCallback } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import Loading from '../components/Loading'
import PostForm from '../components/PostForm'
import useAuth from '../hooks/useAuth'
import usePosts from '../hooks/usePosts'
import useRequest from '../hooks/useRequest'
import { getPost } from '../services/api'

// Crea una publicación (/publicar) o edita una propia (/publicaciones/:id/editar)
export default function PostEditor () {
  const { id } = useParams()
  const { user } = useAuth()
  const { categories, savePost } = usePosts()
  const navigate = useNavigate()
  const loadPost = useCallback(() => id ? getPost(id) : Promise.resolve(null), [id])
  const { data: post, loading, error } = useRequest(loadPost)

  if (loading) return <Loading />
  if (error) return <EmptyState title={error} to='/mis-publicaciones' action='Mis publicaciones' />
  if (post && post.seller.id !== user.id) return <Navigate to='/mis-publicaciones' replace />

  const initialValues = post
    ? {
        title: post.title,
        category_id: post.category.id,
        condition: post.condition,
        price: post.price,
        comuna: post.comuna,
        description: post.description,
        image_url: post.image_url
      }
    : undefined

  const handleSubmit = async (input) => {
    const saved = await savePost(id, input)
    navigate(`/publicaciones/${saved.id}`)
  }

  return (
    <>
      <h1 className='h3 mb-3'>{id ? 'Editar publicación' : 'Publica un producto para gatos'}</h1>
      <PostForm
        key={id ?? 'new'}
        initialValues={initialValues}
        categories={categories}
        submitLabel={id ? 'Guardar cambios' : 'Publicar'}
        onSubmit={handleSubmit}
        onCancel={() => navigate(-1)}
      />
    </>
  )
}
