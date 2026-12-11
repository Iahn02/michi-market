import { useState } from 'react'
import { Alert, Button, Col, Form, Row } from 'react-bootstrap'
import useForm from '../hooks/useForm'
import { errorMessage } from '../services/api'
import FormField from './FormField'
import ProductCard from './ProductCard'

const emptyPost = { title: '', category_id: '', condition: '', price: '', comuna: '', description: '', image_url: '' }

// Formulario compartido para crear y editar una publicación
export default function PostForm ({ initialValues = emptyPost, categories, submitLabel, onSubmit, onCancel }) {
  const [values, handleChange] = useForm(initialValues)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      await onSubmit({ ...values, category_id: Number(values.category_id), price: Number(values.price) })
    } catch (err) {
      setError(errorMessage(err))
      setSaving(false)
    }
  }

  const field = (name) => ({ name, value: values[name], onChange: handleChange, required: true })

  return (
    <Row className='g-4'>
      <Col lg={8}>
        <Form onSubmit={handleSubmit}>
          {error && <Alert variant='danger'>{error}</Alert>}
          <FormField label='Título' {...field('title')} maxLength={100} placeholder='Ej: Rascador torre 90 cm' />
          <Row>
            <Col sm={6}>
              <FormField label='Categoría' {...field('category_id')}>
                <option value=''>Selecciona</option>
                {categories.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              </FormField>
            </Col>
            <Col sm={6}>
              <FormField label='Estado' {...field('condition')}>
                <option value=''>Selecciona</option>
                <option value='nuevo'>Nuevo</option>
                <option value='usado'>Usado</option>
              </FormField>
            </Col>
            <Col sm={6}><FormField label='Precio (CLP)' type='number' min={1} step={1} {...field('price')} /></Col>
            <Col sm={6}><FormField label='Comuna' maxLength={60} {...field('comuna')} placeholder='Ej: Ñuñoa' /></Col>
          </Row>
          <FormField label='Descripción' as='textarea' rows={4} {...field('description')} />
          <FormField
            label='URL de la imagen'
            {...field('image_url')}
            pattern='(https?://|/images/).+'
            title='Debe comenzar con http:// o https://'
            placeholder='https://...'
          />
          <div className='d-flex gap-2'>
            <Button type='submit' disabled={saving}>{saving ? 'Guardando...' : submitLabel}</Button>
            <Button variant='outline-primary' onClick={onCancel}>Cancelar</Button>
          </div>
        </Form>
      </Col>
      <Col lg={4}>
        <p className='fw-semibold small mb-2'>Vista previa</p>
        <ProductCard
          post={{ ...values, title: values.title || 'Título del producto', condition: values.condition || 'estado', comuna: values.comuna || 'comuna' }}
        >
          <span className='text-secondary small'>Así se verá en la tienda</span>
        </ProductCard>
      </Col>
    </Row>
  )
}
