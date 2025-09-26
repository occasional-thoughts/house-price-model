import React, { useState } from 'react'

/**
 * HousePricePredictor.jsx
 * Single-file React component (TailwindCSS) to act as a frontend for your
 * Bangalore house price prediction ML model.
 *
 * This version exposes the exact fields you asked for:
 * - location (string / select)
 * - size (BHK)
 * - total_sqft (numeric)
 * - bathrooms (numeric)
 * - balcony (numeric)
 *
 * Backend contract: POST JSON to /predict with these keys: { location, bhk, total_sqft, bathrooms, balcony }
 * and the backend should return JSON: { price: number } (or predicted_price / prediction).
 */

const API_URL = process.env.REACT_APP_PREDICT_API || 'http://localhost:8000/predict'

const sampleLocations = [
  'Koramangala',
  'Indiranagar',
  'Whitefield',
  'Jayanagar',
  'HSR Layout',
  'Electronics City',
  'Malleshwaram',
  'Banashankari',
  'Rajajinagar',
  'Other',
]

function defaultFeatures() {
  return {
    location: 'Koramangala',
    bhk: 2,           // "size" as BHK
    total_sqft: 1000,
    bathrooms: 2,
    balcony: 1,
  }
}

export default function HousePricePredictor() {
  const [features, setFeatures] = useState(defaultFeatures())
  const [predicted, setPredicted] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  function handleChange(e) {
    const { name, value, type } = e.target
    const parsed = type === 'number' ? (value === '' ? '' : Number(value)) : value
    setFeatures((f) => ({ ...f, [name]: parsed }))
  }

  function buildPayload() {
    // Keep payload keys simple and matching what your model expects.
    return {
      location: features.location,
      bhk: features.bhk,
      total_sqft: features.total_sqft,
      bathrooms: features.bathrooms,
      balcony: features.balcony,
    }
  }

  async function predict(e) {
    e && e.preventDefault()
    setError(null)
    setPredicted(null)
    setLoading(true)

    const payload = buildPayload()

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const text = await res.text()
        throw new Error(`Server error: ${res.status} ${text}`)
      }

      const data = await res.json()
      const price = data.price ?? data.predicted_price ?? data.prediction
      if (price == null) throw new Error('Unexpected response format from API')

      setPredicted(Number(price))
    } catch (err) {
      console.error(err)
      setError(err.message || 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  function prettyINR(x) {
    try {
      return Number(x).toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
    } catch {
      return x
    }
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-4">Bangalore House Price Predictor</h1>

      <form className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white shadow-md rounded-2xl p-6" onSubmit={predict}>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium">Location</label>
          <select
            name="location"
            value={features.location}
            onChange={handleChange}
            className="mt-1 block w-full rounded p-2 border"
          >
            {sampleLocations.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium">Size (BHK)</label>
          <input
            name="bhk"
            type="number"
            min={1}
            value={features.bhk}
            onChange={handleChange}
            className="mt-1 block w-full rounded p-2 border"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium">Total Area (sq ft)</label>
          <input
            name="total_sqft"
            type="number"
            min={100}
            value={features.total_sqft}
            onChange={handleChange}
            className="mt-1 block w-full rounded p-2 border"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium">Bathrooms</label>
          <input
            name="bathrooms"
            type="number"
            min={0}
            value={features.bathrooms}
            onChange={handleChange}
            className="mt-1 block w-full rounded p-2 border"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium">Balcony</label>
          <input
            name="balcony"
            type="number"
            min={0}
            value={features.balcony}
            onChange={handleChange}
            className="mt-1 block w-full rounded p-2 border"
          />
        </div>

        <div className="md:col-span-2 flex gap-3 mt-2">
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow hover:opacity-95 disabled:opacity-60"
            disabled={loading}
          >
            {loading ? 'Predicting...' : 'Predict Price'}
          </button>

          <button
            type="button"
            className="px-4 py-2 bg-gray-100 rounded-lg"
            onClick={() => setFeatures(defaultFeatures())}
            disabled={loading}
          >
            Reset
          </button>

          <button
            type="button"
            className="px-4 py-2 bg-green-50 rounded-lg"
            onClick={() => setFeatures({ location: 'Indiranagar', bhk: 3, total_sqft: 1400, bathrooms: 2, balcony: 2 })}
            disabled={loading}
          >
            Fill Demo
          </button>
        </div>
      </form>

      <div className="mt-6 bg-white shadow rounded-2xl p-6">
        <h2 className="text-lg font-medium mb-2">Prediction</h2>
        {error && <div className="text-red-600">Error: {error}</div>}
        {predicted == null ? (
          <div className="text-gray-600">No prediction yet — enter values and click Predict.</div>
        ) : (
          <div className="text-2xl font-semibold">{prettyINR(predicted)}</div>
        )}

        <div className="mt-4 text-sm text-gray-500">
          <strong>Note:</strong> Make sure your backend model accepts the payload and returns JSON like
          <code className="ml-1">{`{ price: 12345678 }`}</code>. Do encoding/scaling in the backend so the frontend stays simple.
        </div>
      </div>
    </div>
  )
}
