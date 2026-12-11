import { useCallback, useEffect, useState } from 'react'
import { Alert, Col, Form, Pagination, Row } from 'react-bootstrap'
import EmptyState from '../components/EmptyState'
import Loading from '../components/Loading'
import ProductGrid from '../components/ProductGrid'
import ShopFilters from '../components/ShopFilters'
import usePosts from '../hooks/usePosts'
import useRequest from '../hooks/useRequest'
import { getPosts } from '../services/api'
import { initialFilters, toQueryParams } from '../utils/filters'

export default function Shop () {
  const { categories, filters, setFilters } = usePosts()
  const [search, setSearch] = useState(filters.search)
  // Cambia al limpiar para reiniciar el formulario de filtros
  const [formKey, setFormKey] = useState(0)

  // Espera a que se deje de escribir antes de buscar
  useEffect(() => {
    if (search === filters.search) return
    const timer = setTimeout(() => setFilters((current) => ({ ...current, search, page: 1 })), 300)
    return () => clearTimeout(timer)
  }, [search, filters.search, setFilters])

  const loadPosts = useCallback(() => getPosts(toQueryParams(filters)), [filters])
  const { data, loading, error } = useRequest(loadPosts)

  const update = (changes) => setFilters((current) => ({ ...current, page: 1, ...changes }))

  const clearFilters = () => {
    setSearch('')
    setFilters(initialFilters)
    setFormKey((key) => key + 1)
  }

  return (
    <Row className='g-4'>
      <Col md={3}>
        <ShopFilters key={formKey} categories={categories} filters={filters} onApply={update} onClear={clearFilters} />
      </Col>
      <Col md={9}>
        <h1 className='visually-hidden'>Tienda</h1>
        <div className='d-flex flex-wrap gap-2 mb-3'>
          <Form.Control
            type='search'
            className='flex-grow-1 w-auto'
            placeholder='Buscar productos para gato...'
            aria-label='Buscar productos'
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Form.Select className='w-auto' aria-label='Ordenar' value={filters.order} onChange={(event) => update({ order: event.target.value })}>
            <option value='newest'>Más nuevos</option>
            <option value='price_asc'>Precio: menor a mayor</option>
            <option value='price_desc'>Precio: mayor a menor</option>
          </Form.Select>
        </div>

        {loading && <Loading />}
        {error && <Alert variant='danger'>{error}</Alert>}
        {data && (data.total === 0
          ? <EmptyState title='No hay publicaciones con esos filtros' />
          : (
            <>
              <ProductGrid posts={data.results} columns={3} />
              {data.total_pages > 1 && (
                <Pagination className='justify-content-center mt-4'>
                  {Array.from({ length: data.total_pages }, (_, index) => index + 1).map((page) => (
                    <Pagination.Item key={page} active={page === data.page} onClick={() => update({ page })}>{page}</Pagination.Item>
                  ))}
                </Pagination>
              )}
            </>
            ))}
      </Col>
    </Row>
  )
}
