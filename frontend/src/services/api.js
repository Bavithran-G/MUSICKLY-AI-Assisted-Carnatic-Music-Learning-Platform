
const API_BASE_URL = 'http://127.0.0.1:8000'

export async function getApiStatus() {
  const response = await fetch(`${API_BASE_URL}/api/status`)

  if (!response.ok) {
    throw new Error('Unable to connect to MUSICKLY backend')
  }

  return response.json()
}
