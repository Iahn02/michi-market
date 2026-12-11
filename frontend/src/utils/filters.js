export const initialFilters = {
  search: '', categoryIds: [], condition: '', minPrice: '', maxPrice: '', order: 'newest', page: 1
}

// Traduce los filtros de la interfaz a los query params de GET /posts
export const toQueryParams = ({ search, categoryIds, condition, minPrice, maxPrice, order, page }) => ({
  search: search || undefined,
  category_id: categoryIds.length ? categoryIds.join(',') : undefined,
  condition: condition || undefined,
  min_price: minPrice || undefined,
  max_price: maxPrice || undefined,
  order,
  page
})
