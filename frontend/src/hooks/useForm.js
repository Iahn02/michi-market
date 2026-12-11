import { useState } from 'react'

export default function useForm (initialValues) {
  const [values, setValues] = useState(initialValues)

  const handleChange = ({ target: { name, value } }) =>
    setValues((current) => ({ ...current, [name]: value }))

  return [values, handleChange]
}
