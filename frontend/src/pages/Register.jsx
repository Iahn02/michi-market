import { useState } from 'react'
import { Alert, Button, Form } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router-dom'
import FormField from '../components/FormField'
import useForm from '../hooks/useForm'
import { errorMessage, registerUser } from '../services/api'

export default function Register () {
  const [values, handleChange] = useForm({ name: '', email: '', password: '', repeat: '', phone: '', picture_url: '' })
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (event) => {
    event.preventDefault()
    const { repeat, ...user } = values
    if (user.password !== repeat) return setError('Las contraseñas no coinciden')

    setError('')
    setSending(true)
    try {
      await registerUser(user)
      navigate('/login', { state: { registeredEmail: user.email } })
    } catch (err) {
      setError(errorMessage(err))
      setSending(false)
    }
  }

  const field = (name) => ({ name, value: values[name], onChange: handleChange })

  return (
    <Form onSubmit={handleSubmit} className='form-narrow mx-auto'>
      <h1 className='h3 mb-3'>Crea tu cuenta</h1>
      {error && <Alert variant='danger'>{error}</Alert>}
      <FormField label='Nombre' {...field('name')} required autoComplete='name' />
      <FormField label='Correo electrónico' type='email' {...field('email')} required autoComplete='email' />
      <FormField label='Contraseña' type='password' {...field('password')} required minLength={6} autoComplete='new-password' />
      <FormField label='Repetir contraseña' type='password' {...field('repeat')} required autoComplete='new-password' />
      <FormField label='Teléfono (opcional)' type='tel' {...field('phone')} autoComplete='tel' />
      <FormField label='URL de foto de perfil (opcional)' type='url' {...field('picture_url')} />
      <Button type='submit' className='w-100' disabled={sending}>Registrarme</Button>
      <p className='text-center mt-3'>¿Ya tienes cuenta? <Link to='/login'>Inicia sesión</Link></p>
    </Form>
  )
}
