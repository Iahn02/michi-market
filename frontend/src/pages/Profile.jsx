import { Button, Card, Col, Row } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import Avatar from '../components/Avatar'
import useAuth from '../hooks/useAuth'
import usePosts from '../hooks/usePosts'
import { formatDate } from '../utils/format'

export default function Profile () {
  const { user } = useAuth()
  const { myPosts, favorites } = usePosts()

  const counters = [
    { to: '/mis-publicaciones', label: 'Mis publicaciones', total: myPosts?.length },
    { to: '/favoritos', label: 'Mis favoritos', total: favorites?.length }
  ]

  return (
    <div className='form-narrow mx-auto text-center'>
      <Card body>
        <Avatar user={user} large />
        <h1 className='h3 mt-3'>{user.name}</h1>
        <p className='text-secondary mb-1'>{user.email}{user.phone && ` · ${user.phone}`}</p>
        <p className='text-secondary small'>Miembro desde {formatDate(user.created_at, { month: 'long', year: 'numeric' })}</p>
        <Row className='g-3'>
          {counters.map(({ to, label, total }) => (
            <Col key={to} xs={6}>
              <Link to={to} className='d-block hero rounded p-3 text-decoration-none'>
                <span className='d-block price fs-2'>{total ?? '…'}</span>
                <span className='text-dark fw-semibold'>{label}</span>
              </Link>
            </Col>
          ))}
        </Row>
      </Card>
      <Button as={Link} to='/publicar' className='w-100 mt-3'>+ Crear nueva publicación</Button>
    </div>
  )
}
