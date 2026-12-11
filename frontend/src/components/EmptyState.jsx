import { Button } from 'react-bootstrap'
import { Link } from 'react-router-dom'

export default function EmptyState ({ title, to, action }) {
  return (
    <div className='text-center bg-light rounded py-5'>
      <p className='fw-bold'>{title}</p>
      {to && <Button as={Link} to={to}>{action}</Button>}
    </div>
  )
}
