import { useEffect, useState } from 'react'
import axios from 'axios'
import CountryDetails from './components/CountryDetails'

const countriesUrl =
  'https://studies.cs.helsinki.fi/restcountries/api/all'

const App = () => {
  const [countries, setCountries] = useState([])
  const [query, setQuery] = useState('')
  const [selectedCountry, setSelectedCountry] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    axios.get(countriesUrl)
      .then(response => {
        setCountries(response.data)
        setLoading(false)
      })
      .catch(() => {
        setError('Could not load countries')
        setLoading(false)
      })
  }, [])

  const search = query.trim().toLowerCase()

  const matches = search
    ? countries.filter(country =>
        country.name.common.toLowerCase().includes(search)
      )
    : []

  const countryToShow = selectedCountry ||
    (matches.length === 1 ? matches[0] : null)

  const handleSearch = event => {
    setQuery(event.target.value)
    setSelectedCountry(null)
  }

  return (
    <main className="container">
      <h1>Countries</h1>

      <div className="search">
        Find countries:
        <input
          value={query}
          onChange={handleSearch}
          placeholder="Search a country..."
        />
      </div>

      {loading && <p>Loading countries...</p>}

      {error && <p className="error">{error}</p>}

      {!loading && !error && search && matches.length === 0 && (
        <p>No countries found.</p>
      )}

      {matches.length > 10 && (
        <p className="warning">
          Too many matches, specify another filter.
        </p>
      )}

      {matches.length > 1 && matches.length <= 10 &&
        !selectedCountry && (
          <ul className="country-list">
            {matches.map(country => (
              <li key={country.cca3}>
                {country.name.common}

                <button
                  onClick={() => setSelectedCountry(country)}
                >
                  show
                </button>
              </li>
            ))}
          </ul>
        )}

      {countryToShow && (
        <CountryDetails
          key={countryToShow.cca3}
          country={countryToShow}
        />
      )}
    </main>
  )
}

export default App