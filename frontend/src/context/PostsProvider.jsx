// Estado global de la zona privada: categorías, favoritos, mis publicaciones y filtros.
// Se monta junto a las rutas privadas, así se descarta al cerrar sesión.
import { useCallback, useEffect, useMemo, useState } from 'react'
import * as api from '../services/api'
import { PostsContext } from './contexts'
import { initialFilters } from '../utils/filters'

export default function PostsProvider ({ children }) {
  const [categories, setCategories] = useState([])
  const [favorites, setFavorites] = useState(null)
  const [myPosts, setMyPosts] = useState(null)
  const [filters, setFilters] = useState(initialFilters)
  const [error, setError] = useState('')

  const fail = useCallback((err) => setError(api.errorMessage(err)), [])

  const loadFavorites = useCallback(
    () => api.getMyFavorites().then(({ results }) => setFavorites(results)).catch(fail), [fail])
  const loadMyPosts = useCallback(
    () => api.getMyPosts().then(({ results }) => setMyPosts(results)).catch(fail), [fail])

  useEffect(() => {
    api.getCategories().then(setCategories).catch(fail)
    loadFavorites()
    loadMyPosts()
  }, [fail, loadFavorites, loadMyPosts])

  const favoriteIds = useMemo(() => new Set(favorites?.map((post) => post.id)), [favorites])

  const toggleFavorite = useCallback(async (postId) => {
    setError('')
    try {
      await (favoriteIds.has(postId) ? api.removeFavorite(postId) : api.addFavorite(postId))
    } catch (err) {
      fail(err)
    }
    await loadFavorites()
  }, [favoriteIds, fail, loadFavorites])

  const savePost = useCallback(async (id, input) => {
    const post = id ? await api.updatePost(id, input) : await api.createPost(input)
    await Promise.all([loadMyPosts(), loadFavorites()])
    return post
  }, [loadMyPosts, loadFavorites])

  const removePost = useCallback(async (id) => {
    await api.deletePost(id)
    await Promise.all([loadMyPosts(), loadFavorites()])
  }, [loadMyPosts, loadFavorites])

  const value = useMemo(
    () => ({ categories, favorites, myPosts, favoriteIds, filters, error, setFilters, setError, toggleFavorite, savePost, removePost }),
    [categories, favorites, myPosts, favoriteIds, filters, error, toggleFavorite, savePost, removePost])

  return <PostsContext.Provider value={value}>{children}</PostsContext.Provider>
}
