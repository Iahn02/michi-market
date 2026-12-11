import { startTransition } from 'react'
import { Button, Container, Nav, Navbar } from 'react-bootstrap'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth'

const privateLinks = [
  { to: '/tienda', label: 'Tienda' },
  { to: '/favoritos', label: 'Favoritos' },
  { to: '/perfil', label: 'Mi perfil' }
]

export default function AppNavbar () {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  // React Router navega dentro de una transición: al cerrar sesión en la misma,
  // la ruta privada no alcanza a redirigir a /login antes de salir de ella
  const handleLogout = () => startTransition(() => {
    navigate('/', { replace: true })
    logout()
  })

  return (
    <Navbar bg='light' expand='md' collapseOnSelect className='border-bottom'>
      <Container>
        <Navbar.Brand as={Link} to='/' className='fw-bold'>🐱 Michi Market</Navbar.Brand>
        <Navbar.Toggle aria-controls='main-nav' />
        <Navbar.Collapse id='main-nav' className='justify-content-end'>
          {user
            ? (
              <Nav className='align-items-md-center gap-md-2'>
                {privateLinks.map(({ to, label }) => (
                  <Nav.Link key={to} as={NavLink} to={to} eventKey={to}>{label}</Nav.Link>
                ))}
                <Button as={Link} to='/publicar' size='sm'>+ Publicar</Button>
                <Button variant='link' size='sm' className='text-secondary' onClick={handleLogout}>Salir</Button>
              </Nav>
              )
            : (
              <Nav className='gap-2 py-2 py-md-0'>
                <Button as={Link} to='/registro' variant='outline-primary' size='sm'>Regístrate</Button>
                <Button as={Link} to='/login' size='sm'>Iniciar sesión</Button>
              </Nav>
              )}
        </Navbar.Collapse>
      </Container>
    </Navbar>
  )
}
