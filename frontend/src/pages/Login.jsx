import { useState } from 'react'
import { Alert, Button, Card, Form } from 'react-bootstrap'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import FormField from '../components/FormField'
import useAuth from '../hooks/useAuth'
import useForm from '../hooks/useForm'
import { errorMessage } from '../services/api'

export default function Login () {
  const { state } = useLocation()
  const [values, handleChange] = useForm({ email: state?.registeredEmail ?? '', password: '' })
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSending(true)
    try {
      await login(values)
      navigate(state?.from ?? '/tienda', { replace: true })
    } catch (err) {
      setError(errorMessage(err))
      setSending(false)
    }
  }

  return (
    <Card body className='form-narrow mx-auto'>
      <Form onSubmit={handleSubmit}>
        <h1 className='h3 text-center mb-3'>Iniciar sesión</h1>
        {state?.registeredEmail && <Alert variant='success'>Cuenta creada. Ya puedes entrar.</Alert>}
        {error && <Alert variant='danger'>{error}</Alert>}
        <FormField label='Correo electrónico' name='email' type='email' value={values.email} onChange={handleChange} required autoComplete='email' />
        <FormField label='Contraseña' name='password' type='password' value={values.password} onChange={handleChange} required autoComplete='current-password' />
        <Button type='submit' className='w-100' disabled={sending}>Entrar</Button>
        <p className='text-center mt-3 mb-0'>¿No tienes cuenta? <Link to='/registro'>Regístrate</Link></p>
      </Form>
    </Card>
  )
}
