import { Button, Card, Col, Row } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import useAuth from '../hooks/useAuth'

const categories = [
  ['Alimento', 'alimento'], ['Juguetes', 'juguetes'], ['Rascadores', 'rascadores'],
  ['Camas', 'camas'], ['Higiene', 'higiene'], ['Accesorios', 'accesorios']
]

const steps = [
  ['1. Regístrate', 'Crea tu cuenta gratis'],
  ['2. Publica o explora', 'Sube productos o busca'],
  ['3. Contacta', 'Habla directo con quien vende']
]

export default function Home () {
  const { user } = useAuth()

  return (
    <>
      <Row className='hero rounded align-items-center p-4 g-4'>
        <Col md={7}>
          <h1 className='fw-bold'>Todo para tu michi, de gatolovers para gatolovers</h1>
          <p className='text-secondary'>Compra y vende alimento, juguetes, rascadores y accesorios.</p>
          {user
            ? <Button as={Link} to='/tienda' size='lg'>Ir a la tienda</Button>
            : (
              <div className='d-flex flex-wrap gap-2'>
                <Button as={Link} to='/registro' size='lg'>Crear mi cuenta</Button>
                <Button as={Link} to='/login' size='lg' variant='outline-primary'>Ya tengo cuenta</Button>
              </div>
              )}
        </Col>
        <Col md={5}><img src='/images/hero.svg' alt='Un gato' className='img-fluid rounded' /></Col>
      </Row>

      <h2 className='h4 text-center mt-5 mb-3'>Categorías</h2>
      <Row xs={2} sm={3} lg={6} className='g-3 text-center'>
        {categories.map(([name, image]) => (
          <Col key={name}>
            <img src={`/images/${image}.svg`} alt='' className='img-fluid rounded' />
            <div className='mt-1'>{name}</div>
          </Col>
        ))}
      </Row>

      <Row xs={1} md={3} className='g-3 mt-4 text-center'>
        {steps.map(([title, text]) => (
          <Col key={title}>
            <Card body className='h-100'>
              <div className='fw-bold'>{title}</div>
              <div className='text-secondary small'>{text}</div>
            </Card>
          </Col>
        ))}
      </Row>
    </>
  )
}
