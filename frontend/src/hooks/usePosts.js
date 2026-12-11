import { useContext } from 'react'
import { PostsContext } from '../context/contexts'

export default function usePosts () {
  return useContext(PostsContext)
}
