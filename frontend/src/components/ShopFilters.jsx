import { Button, Form } from 'react-bootstrap'
import { useState } from 'react'
import FormField from './FormField'

export default function ShopFilters ({ categories, filters, onApply, onClear }) {
  const [draft, setDraft] = useState(filters)

  const handleChange = ({ target: { name, value } }) => setDraft((current) => ({ ...current, [name]: value }))

  const toggleCategory = (id) => setDraft((current) => ({
    ...current,
    categoryIds: current.categoryIds.includes(id)
      ? current.categoryIds.filter((item) => item !== id)
      : [...current.categoryIds, id]
  }))

  const handleSubmit = (event) => {
    event.preventDefault()
    const { categoryIds, condition, minPrice, maxPrice } = draft
    onApply({ categoryIds, condition, minPrice, maxPrice })
  }

  return (
    <Form onSubmit={handleSubmit} className='border rounded p-3'>
      <h2 className='h5'>Filtros</h2>
      <fieldset className='mb-3'>
        <legend className='fw-semibold small'>Categoría</legend>
        {categories.map(({ id, name }) => (
          <Form.Check
            key={id}
            id={`category-${id}`}
            label={name}
            checked={draft.categoryIds.includes(id)}
            onChange={() => toggleCategory(id)}
          />
        ))}
      </fieldset>
      <FormField label='Precio mínimo' name='minPrice' type='number' min={0} value={draft.minPrice} onChange={handleChange} />
      <FormField label='Precio máximo' name='maxPrice' type='number' min={0} value={draft.maxPrice} onChange={handleChange} />
      <FormField label='Estado' name='condition' value={draft.condition} onChange={handleChange}>
        <option value=''>Todos</option>
        <option value='nuevo'>Nuevo</option>
        <option value='usado'>Usado</option>
      </FormField>
      <Button type='submit' className='w-100 mb-2'>Aplicar filtros</Button>
      <Button variant='outline-primary' className='w-100' onClick={onClear}>Limpiar</Button>
    </Form>
  )
}
