import { Spinner } from 'react-bootstrap'

export default function Loading () {
  return (
    <div className='text-center py-5'>
      <Spinner animation='border' role='status'>
        <span className='visually-hidden'>Cargando...</span>
      </Spinner>
    </div>
  )
}
