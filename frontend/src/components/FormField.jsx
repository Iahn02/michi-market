import { Form } from 'react-bootstrap'

export default function FormField ({ label, name, className = 'mb-3', children, ...props }) {
  return (
    <Form.Group controlId={name} className={className}>
      <Form.Label className='fw-semibold small'>{label}</Form.Label>
      {children
        ? <Form.Select name={name} {...props}>{children}</Form.Select>
        : <Form.Control name={name} {...props} />}
    </Form.Group>
  )
}
