import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { Alert } from 'react-bootstrap'
import PostsProvider from '../context/PostsProvider'
import useAuth from '../hooks/useAuth'
import usePosts from '../hooks/usePosts'
import Loading from './Loading'

function PrivateContent () {
  const { error, setError } = usePosts()
  return (
    <>
      {error && <Alert variant='danger' dismissible onClose={() => setError('')}>{error}</Alert>}
      <Outlet />
    </>
  )
}

export function PrivateRoute () {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <Loading />
  if (!user) return <Navigate to='/login' replace state={{ from: location.pathname }} />

  return (
    <PostsProvider>
      <PrivateContent />
    </PostsProvider>
  )
}

export function PublicOnlyRoute () {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <Loading />
  if (user) return <Navigate to={location.state?.from ?? '/tienda'} replace />

  return <Outlet />
}
