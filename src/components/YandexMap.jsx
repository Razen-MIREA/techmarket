import { useEffect, useRef, useState } from 'react'
import { site } from '../siteConfig'
import { PinIcon } from './Icons'

const API_KEY = import.meta.env.VITE_YANDEX_MAPS_API_KEY || ''

function loadYandexMaps(apiKey) {
  if (window.ymaps3?.ready) return window.ymaps3.ready

  return new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-yandex-maps-api]')
    if (existing) {
      existing.addEventListener('load', () => resolve(window.ymaps3?.ready), { once: true })
      existing.addEventListener('error', () => reject(new Error('Не удалось загрузить Яндекс Карты.')), { once: true })
      if (window.ymaps3?.ready) resolve(window.ymaps3.ready)
      return
    }

    const script = document.createElement('script')
    script.dataset.yandexMapsApi = 'true'
    script.src = `https://api-maps.yandex.ru/v3/?apikey=${encodeURIComponent(apiKey)}&lang=ru_RU`
    script.async = true
    script.onload = () => {
      if (window.ymaps3?.ready) resolve(window.ymaps3.ready)
      else reject(new Error('API Яндекс Карт загрузился некорректно.'))
    }
    script.onerror = () => reject(new Error('Не удалось загрузить Яндекс Карты.'))
    document.head.appendChild(script)
  }).then((ready) => ready)
}

export default function YandexMap() {
  const mapNode = useRef(null)
  const mapInstance = useRef(null)
  const [mapError, setMapError] = useState('')
  const center = Array.isArray(site.mapCenter) && site.mapCenter.length === 2
    ? site.mapCenter
    : null

  useEffect(() => {
    if (!API_KEY || !center || !mapNode.current) return undefined
    let cancelled = false

    const initialize = async () => {
      try {
        // Ключ с неверным доменом Яндекс не отклоняет явно — ждём ответ не дольше 8 с, иначе запасная карта
        await Promise.race([
          loadYandexMaps(API_KEY),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Карта не ответила вовремя.')), 8000)),
        ])
        if (cancelled || !mapNode.current || !window.ymaps3) return

        const { YMap, YMapDefaultSchemeLayer, YMapDefaultFeaturesLayer, YMapMarker } = window.ymaps3
        const map = new YMap(mapNode.current, {
          location: { center, zoom: site.mapZoom || 16 },
        })
        map.addChild(new YMapDefaultSchemeLayer())
        map.addChild(new YMapDefaultFeaturesLayer())

        const markerContent = document.createElement('div')
        markerContent.className = 'yandex-map__marker'
        markerContent.textContent = site.name
        map.addChild(new YMapMarker({ coordinates: center }, markerContent))
        mapInstance.current = map
      } catch (error) {
        console.error('[YandexMap]', error)
        if (!cancelled) setMapError(error?.message || 'Карта временно недоступна.')
      }
    }

    initialize()
    return () => {
      cancelled = true
      if (mapInstance.current?.destroy) mapInstance.current.destroy()
      mapInstance.current = null
    }
  }, [center?.[0], center?.[1]])

  const searchUrl = `https://yandex.ru/maps/?text=${encodeURIComponent(site.address)}`

  if (!center) {
    return (
      <div className="yandex-map yandex-map--placeholder">
        <div className="yandex-map__placeholder-content">
          <span className="yandex-map__pin"><PinIcon /></span>
          <h3>Схема проезда</h3>
          <p>{site.address}</p>
          <a className="button button--secondary" href={searchUrl} target="_blank" rel="noreferrer">
            Открыть в Яндекс Картах
            <span className="visually-hidden"> (в новой вкладке)</span>
          </a>
        </div>
      </div>
    )
  }

  // Если JS API не загрузился (ключ, Referer, блокировщик) или ключа нет — обычная карта без ключа
  if (!API_KEY || mapError) {
    const [lon, lat] = center
    return (
      <div className="yandex-map">
        <iframe
          className="yandex-map__canvas"
          title={`Яндекс Карта: ${site.address}`}
          src={`https://yandex.ru/map-widget/v1/?ll=${lon}%2C${lat}&z=${site.mapZoom || 16}&pt=${lon}%2C${lat}%2Cpm2rdm`}
          loading="lazy"
          style={{ border: 0 }}
        />
        <a className="yandex-map__external" href={searchUrl} target="_blank" rel="noreferrer">
          Открыть в Яндекс Картах
          <span className="visually-hidden"> (в новой вкладке)</span>
        </a>
      </div>
    )
  }

  return (
    <div className="yandex-map">
      <div className="yandex-map__canvas" ref={mapNode} aria-label={`Яндекс Карта: ${site.address}`} />
      {mapError && <p className="yandex-map__error" role="alert">{mapError}</p>}
      <a className="yandex-map__external" href={searchUrl} target="_blank" rel="noreferrer">
        Открыть в Яндекс Картах
        <span className="visually-hidden"> (в новой вкладке)</span>
      </a>
    </div>
  )
}
