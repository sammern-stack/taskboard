import { useEffect, useState } from 'react'

function App() {
  const [data, setData] = useState()

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((d) => setData(d))
  }, [])

  return (
    <main>
      <h1>My App</h1>
      <pre>API status: {JSON.stringify(data, null, 2)}</pre>
    </main>
  )
}

export default App
