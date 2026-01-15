import * as React from 'react'

declare global {
    interface Window {
        ymaps?: any
    }
}

type Props = {
    center?: [number, number]
    zoom?: number
    height?: number | string
}

export function YandexMapDarkV2({
    center = [55.755814, 37.617635],
    zoom = 11,
    height = 620,
}: Props) {
    const mapRef = React.useRef<HTMLDivElement | null>(null)
    const initializedRef = React.useRef(false)

    React.useEffect(() => {
        if (initializedRef.current) return
        initializedRef.current = true

        let map: any

        function loadScript(): Promise<void> {
            if (window.ymaps) return Promise.resolve()
            return new Promise((resolve, reject) => {
                const script = document.createElement('script')
                script.src = 'https://api-maps.yandex.ru/2.1/?lang=ru_RU'
                script.async = true
                script.onload = () => resolve()
                script.onerror = () => reject()
                document.head.appendChild(script)
            })
        }

        loadScript().then(() => {
            window.ymaps.ready(() => {
                if (!mapRef.current) return

                map = new window.ymaps.Map(
                    mapRef.current,
                    {
                        center,
                        zoom,
                        controls: ['zoomControl'],
                    },
                    { suppressMapOpenBlock: true }
                )

                map.behaviors.disable('scrollZoom')

                const node = mapRef.current!
                const enable = () => map.behaviors.enable('scrollZoom')
                const disable = () => map.behaviors.disable('scrollZoom')

                node.addEventListener('mouseenter', enable)
                node.addEventListener('mouseleave', disable)

                const pane = map.panes.get('ground').getElement()

                pane.style.filter = `
          invert(92%)
          hue-rotate(180deg)
          brightness(0.48)
          contrast(1.35)
          saturate(0.85)
        `
                const balloonLayout =
                    window.ymaps.templateLayoutFactory.createClass(
                        `
          <div style="
            background: rgba(12,12,14,0.95);
            color: #fff;
            padding: 14px 16px;
            border-radius: 14px;
            border: 1px solid rgba(255,255,255,0.12);
            box-shadow: 0 20px 40px rgba(0,0,0,0.55);
            font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial;
            min-width: 220px;
          ">
            <div style="
              font-weight: 900;
              font-size: 14px;
              margin-bottom: 6px;
            ">
              Авторусь
            </div>

            <div style="
              font-size: 12px;
              line-height: 1.6;
              color: rgba(255,255,255,0.75);
            ">
              Официальный автодилер<br/>
              г. Москва
            </div>

            <div style="
              margin-top: 10px;
              display: inline-block;
              padding: 6px 10px;
              border-radius: 999px;
              background: rgba(214,0,0,0.95);
              font-size: 11px;
              font-weight: 800;
            ">
              Построить маршрут
            </div>
          </div>
          `,
                        {
                            build: function () {
                                // @ts-ignore
                                this.constructor.superclass.build.call(this)
                            },
                        }
                    )

                const placemark = new window.ymaps.Placemark(
                    center,
                    {},
                    {
                        iconLayout: 'default#image',
                        iconImageHref:
                            'data:image/svg+xml;utf8,' +
                            encodeURIComponent(`
                <svg width="36" height="36" viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="18" cy="18" r="18" fill="#d60000"/>
                  <circle cx="18" cy="18" r="6" fill="#fff"/>
                </svg>
              `),
                        iconImageSize: [36, 36],
                        iconImageOffset: [-18, -18],

                        balloonLayout,
                        balloonShadow: false,
                        hideIconOnBalloonOpen: false,
                        balloonOffset: [0, -30],
                    }
                )

                map.geoObjects.add(placemark)

                placemark.balloon.open()

                return () => {
                    try {
                        map?.destroy()
                    } catch {}
                }
            })
        })
    }, [center, zoom])

    return (
        <div
            ref={mapRef}
            style={{
                width: '100%',
                height: typeof height === 'number' ? `${height}px` : height,
                background: '#0b0b0d',
            }}
        />
    )
}
