import { useEffect, useState } from 'react'
import { errorMessage } from '../services/api'

// Ejecuta una petición cada vez que cambia `loader` (pásalo envuelto en useCallback)
export default function useRequest (loader) {
  const [result, setResult] = useState({})

  useEffect(() => {
    let active = true
    loader().then(
      (data) => active && setResult({ loader, data }),
      (error) => active && setResult({ loader, error: errorMessage(error) })
    )
    return () => { active = false }
  }, [loader])

  const loading = result.loader !== loader
  return { loading, data: loading ? undefined : result.data, error: loading ? undefined : result.error }
}
