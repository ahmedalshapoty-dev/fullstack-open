import { useEffect, useState } from 'react'
import axios from 'axios'

const weatherDescription = code => {
  if (code === 0) return 'Clear sky'
  if ([1, 2, 3].includes(code)) return 'Cloudy'
  if ([45, 48].includes(code)) return 'Fog'
  if ([51, 53, 55, 56, 57].includes(code)) return 'Drizzle'
  if ([61, 63, 65, 66, 67].includes(code)) return 'Rain'
  if ([71, 73, 75, 77].includes(code)) return 'Snow'
  if ([80, 81, 82].includes(code)) return 'Rain showers'
  if ([85, 86].includes(code)) return 'Snow showers'
  if ([95, 96, 99].includes(code)) return 'Thunderstorm'
  return 'Unknown'
}

const CountryDetails = ({ country }) => {
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const hasCoordinates =
    country.capitalInfo?.latlng?.length >= 2

  useEffect(() => {
    let cancelled = false

    const coordinates = country.capitalInfo?.latlng

    if (!coordinates || coordinates.length < 2) {
      return () => {
        cancelled = true
      }
    }

    axios.get('https://api.open-meteo.com/v1/forecast', {
      params: {
        latitude: coordinates[0],
        longitude: coordinates[1],
        current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m',
        timezone: 'auto'
      }
    })
      .then(response => {
        if (!cancelled) {
          setWeather(response.data.current)
          setLoading(false)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Could not load weather information')
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [country])

  return (
    <section className="country-details">
      <h2>{country.name.common}</h2>

      <p>
        <strong>Capital:</strong>{' '}
        {country.capital?.join(', ') || 'Unknown'}
      </p>

      <p>
        <strong>Area:</strong>{' '}
        {country.area?.toLocaleString()} km²
      </p>

      <p>
        <strong>Population:</strong>{' '}
        {country.population?.toLocaleString()}
      </p>

      <h3>Languages</h3>

      <ul>
        {Object.values(country.languages || {}).map(language => (
          <li key={language}>{language}</li>
        ))}
      </ul>

      <h3>Flag</h3>

      <img
        className="flag"
        src={country.flags.svg}
        alt={`Flag of ${country.name.common}`}
      />

      <h3>
        Weather in {country.capital?.[0] || 'the capital'}
      </h3>

      {!hasCoordinates && (
        <p>Capital coordinates are unavailable</p>
      )}

      {hasCoordinates && loading && (
        <p>Loading weather...</p>
      )}

      {error && <p className="error">{error}</p>}

      {weather && (
        <div className="weather">
          <p>
            <strong>Condition:</strong>{' '}
            {weatherDescription(weather.weather_code)}
          </p>

          <p>
            <strong>Temperature:</strong>{' '}
            {weather.temperature_2m} °C
          </p>

          <p>
            <strong>Feels like:</strong>{' '}
            {weather.apparent_temperature} °C
          </p>

          <p>
            <strong>Humidity:</strong>{' '}
            {weather.relative_humidity_2m}%
          </p>

          <p>
            <strong>Wind speed:</strong>{' '}
            {weather.wind_speed_10m} km/h
          </p>
        </div>
      )}

      <p className="credit">
        Weather data by Open-Meteo
      </p>
    </section>
  )
}

export default CountryDetails