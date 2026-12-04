import type { CSSProperties } from 'react';
import UiText from './UiText';
import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { geoDistance, geoGraticule10, geoOrthographic, geoPath } from 'd3-geo';
import type { FeatureCollection, LineString } from 'geojson';
import { STATION_COORDS, STATION_LEG } from './stationRoute';
import './journeyMap.css';
import geography from '../assets/journey-countries.json?url';
import provinceGeography from '../assets/indonesia-province-lines.json?url';
import { l, unitsFor } from '../domain/content';
import { isUnitUnlocked } from '../domain/progress';
import { useProfile } from '../store';
import { Icon } from './Icon';
import { flagUrl, landmarkUrl } from './iconAssets';
import { Text, Tr } from './Common';
import { useTour } from './Tour';

type Position = [number, number];
type Camera = { center: Position; zoom: number };
const overviewZoomThreshold = 3;
const provinceZoomThreshold = 4;
const overview: Camera = { center: [83, 9], zoom: 1 };
type MapPlace = { name: string; coordinates: Position; unit?: number };
const countries: (MapPlace & { cities: MapPlace[] })[] = [
  { name: 'Indonesia', coordinates: [117, -2], cities: [
    { name: 'Jakarta', coordinates: STATION_COORDS[0], unit: 1 },
    { name: 'Banten', coordinates: STATION_COORDS[1], unit: 2 },
    { name: 'Lampung', coordinates: STATION_COORDS[2], unit: 3 },
  ] },
  { name: 'Sri Lanka', coordinates: [80.7, 7.8], cities: [
    { name: 'Colombo', coordinates: [79.84, 6.93] },
  ] },
  { name: 'Oman', coordinates: [57, 21], cities: [
    { name: 'Muscat', coordinates: [58.57, 23.63] },
  ] },
];
const journey: LineString = {
  type: 'LineString',
  coordinates: [
    countries[0].cities[0].coordinates, [105.99, -5.93], [105.75, -5.87], [105.31, -6.02], [104.77, -6.13],
    [97.5, -2.1], [81.5, 5.2], countries[1].cities[0].coordinates, [75.9, 8.2], [61, 19], countries[2].cities[0].coordinates,
  ],
};
const indonesiaJourney: LineString = { type: 'LineString', coordinates: STATION_LEG };
const graticule = geoGraticule10();
const sphere = { type: 'Sphere' } as const;

export default function JourneyMap() {
  useTour('map');
  const { profile } = useProfile();
  const canvas = useRef<HTMLCanvasElement>(null);
  const pins = useRef<(HTMLButtonElement | null)[]>([]);
  const details = useRef<HTMLElement>(null);
  const camera = useRef<Camera>(overview);
  const pointers = useRef(new Map<number, Position>());
  const draw = useRef<() => void>(() => {});
  const animation = useRef(0);
  const [country, setCountry] = useState<number | null>(null);
  const countryRef = useRef(country);
  countryRef.current = country;
  const provinces = useRef<FeatureCollection | null>(null);
  const [provinceUnavailable, setProvinceUnavailable] = useState(false);
  const activeRoute = useRef<LineString | null>(journey);
  activeRoute.current = country === null ? journey : country === 0 ? indonesiaJourney : null;
  const places = country === null ? countries : countries[country].cities;
  const visiblePlaces = useRef<MapPlace[]>(places);
  visiblePlaces.current = places;
  const [selected, setSelected] = useState<number | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const units = unitsFor(profile);
  const language = profile.language;
  const copy = (id: string, en: string) => language === 'id' ? id : en;

  useEffect(() => {
    document.getElementById('main-title')?.focus({ preventScroll: true });
    const element = canvas.current!;
    const context = element.getContext('2d');
    if (!context) { setUnavailable(true); return; }

    const projection = geoOrthographic().precision(0.5);
    const path = geoPath(projection, context);
    let land: FeatureCollection | undefined;
    let frame = 0;
    const request = new AbortController();
    const theme = matchMedia('(prefers-color-scheme: dark)');
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const width = element.clientWidth, height = element.clientHeight;
        if (!width || !height) return;
        const density = Math.min(devicePixelRatio || 1, 2);
        const actualWidth = Math.round(width * density), actualHeight = Math.round(height * density);
        if (element.width !== actualWidth || element.height !== actualHeight) {
          element.width = actualWidth;
          element.height = actualHeight;
        }
        context.setTransform(density, 0, 0, density, 0, 0);
        context.clearRect(0, 0, width, height);

        const { center, zoom } = camera.current;
        const radius = Math.min(width, height) * 0.43 * zoom;
        const x = width / 2, y = height / 2;
        projection.translate([x, y]).scale(radius).rotate([-center[0], -center[1]]);

        const styles = getComputedStyle(element);
        const color = (name: string) => styles.getPropertyValue(name).trim();
        const ocean = context.createRadialGradient(x - radius * 0.32, y - radius * 0.38, 0, x, y, radius);
        ocean.addColorStop(0, color('--globe-water-light'));
        ocean.addColorStop(1, color('--globe-water'));
        context.beginPath();
        path(sphere);
        context.fillStyle = ocean;
        context.fill();

        context.beginPath();
        path(graticule);
        context.strokeStyle = color('--globe-grid');
        context.lineWidth = 0.7;
        context.stroke();

        if (land) {
          context.beginPath();
          path(land);
          context.fillStyle = color('--globe-land');
          context.fill();
          context.strokeStyle = color('--globe-border');
          context.lineWidth = 1;
          context.stroke();
          element.dataset.land = 'ready';
        }

        const showProvinces = countryRef.current === 0 && zoom >= provinceZoomThreshold && provinces.current;
        element.dataset.provinces = showProvinces ? 'visible' : 'hidden';
        if (showProvinces) {
          context.beginPath();
          path(provinces.current!);
          context.strokeStyle = color('--globe-province');
          context.lineWidth = 0.8;
          context.stroke();
        }

        // Use the local route at city scale, including both ferry ports.
        if (activeRoute.current) {
          context.beginPath();
          path(activeRoute.current);
          context.strokeStyle = color('--globe-route');
          context.lineWidth = 2.5;
          context.lineCap = 'round';
          context.lineJoin = 'round';
          context.setLineDash([5, 5]);
          context.stroke();
          context.setLineDash([]);
          context.lineCap = 'butt';
          context.lineJoin = 'miter';
        }

        context.beginPath();
        path(sphere);
        context.strokeStyle = color('--globe-border');
        context.lineWidth = 1;
        context.stroke();

        visiblePlaces.current.forEach(({ coordinates }, index) => {
          const pin = pins.current[index];
          const point = projection(coordinates);
          if (!pin || !point) return;
          const [left, top] = point;
          pin.hidden = geoDistance(center, coordinates) >= Math.PI / 2
            || left < 20 || left > width - 20 || top < 20 || top > height - 20;
          if (!pin.hidden) {
            pin.style.left = `${left}px`;
            pin.style.top = `${top}px`;
          }
        });

        const card = details.current;
        if (card) {
          const pin = pins.current[Number(card.dataset.portIndex)];
          if (!pin || pin.hidden) {
            card.style.visibility = 'hidden';
          } else {
            const inset = 12;
            const { offsetWidth: cardWidth, offsetHeight: cardHeight } = card;
            const gap = pin.offsetHeight / 2 + 8;
            const below = pin.offsetTop + gap;
            const top = below + cardHeight > height - inset ? pin.offsetTop - gap - cardHeight : below;
            card.style.left = `${Math.max(inset, Math.min(width - inset - cardWidth, pin.offsetLeft - cardWidth / 2))}px`;
            card.style.top = `${Math.max(inset, Math.min(height - inset - cardHeight, top))}px`;
            card.style.visibility = 'visible';
          }
        }
      });
    };

    draw.current = schedule;
    const resize = new ResizeObserver(schedule);
    resize.observe(element);
    theme.addEventListener('change', schedule);
    const themeObserver = new MutationObserver(schedule);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    schedule();

    void fetch(geography, { signal: request.signal })
      .then(response => {
        if (!response.ok) throw new Error('Map data unavailable');
        return response.json() as Promise<FeatureCollection>;
      })
      .then(data => { land = data; schedule(); })
      .catch(() => { if (!request.signal.aborted) setUnavailable(true); });

    return () => {
      request.abort();
      resize.disconnect();
      themeObserver.disconnect();
      theme.removeEventListener('change', schedule);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(animation.current);
      draw.current = () => {};
    };
  }, []);

  useEffect(() => { draw.current(); }, [selected, country]);

  useEffect(() => {
    if (country !== 0 || provinces.current) return;
    const request = new AbortController();
    setProvinceUnavailable(false);
    void fetch(provinceGeography, { signal: request.signal })
      .then(response => {
        if (!response.ok) throw new Error('Province boundaries unavailable');
        return response.json() as Promise<FeatureCollection>;
      })
      .then(data => { provinces.current = data; draw.current(); })
      .catch(() => { if (!request.signal.aborted) setProvinceUnavailable(true); });
    return () => request.abort();
  }, [country]);

  const closeDetails = () => {
    if (selected !== null) pins.current[selected]?.focus({ preventScroll: true });
    setSelected(null);
  };

  const update = (center: Position, zoom: number) => {
    cancelAnimationFrame(animation.current);
    camera.current = {
      center: [((center[0] % 360) + 540) % 360 - 180, Math.max(-85, Math.min(85, center[1]))],
      zoom: Math.max(1, Math.min(60, zoom)),
    };
    draw.current();
  };

  const rotate = (x: number, y: number) => {
    const { center, zoom } = camera.current;
    update([center[0] + x, center[1] + y], zoom);
  };

  const changeZoom = (factor: number) => {
    const zoom = camera.current.zoom * factor;
    if (country !== null && factor < 1 && zoom <= overviewZoomThreshold) {
      reset();
      return;
    }
    update(camera.current.center, zoom);
  };
  const moveTo = (target: Camera) => {
    cancelAnimationFrame(animation.current);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      update(target.center, target.zoom);
      return;
    }
    const start = camera.current, began = performance.now();
    const longitude = ((target.center[0] - start.center[0] + 540) % 360) - 180;
    const step = (now: number) => {
      const t = Math.min(1, (now - began) / 700), eased = t * t * (3 - 2 * t);
      camera.current = { center: [start.center[0] + longitude * eased, start.center[1] + (target.center[1] - start.center[1]) * eased], zoom: start.zoom + (target.zoom - start.zoom) * eased };
      draw.current();
      if (t < 1) animation.current = requestAnimationFrame(step);
      else animation.current = 0;
    };
    animation.current = requestAnimationFrame(step);
  };
  const focusCountry = (index: number) => {
    const cities = countries[index].cities;
    const center: Position = [
      (Math.min(...cities.map(c => c.coordinates[0])) + Math.max(...cities.map(c => c.coordinates[0]))) / 2,
      (Math.min(...cities.map(c => c.coordinates[1])) + Math.max(...cities.map(c => c.coordinates[1]))) / 2,
    ];
    const element = canvas.current!;
    const fit = geoOrthographic().translate([0, 0]).scale(1).rotate([-center[0], -center[1]]);
    const points = cities.map(c => fit(c.coordinates)!);
    const span = (axis: number) => Math.max(...points.map(p => p[axis])) - Math.min(...points.map(p => p[axis]));
    const radius = Math.min(element.clientWidth, element.clientHeight) * 0.43;
    const zoom = cities.length === 1 ? 6 : Math.max(1, Math.min(60,
      (element.clientWidth - 140) / Math.max(span(0), .001) / radius,
      (element.clientHeight - 180) / Math.max(span(1), .001) / radius));
    setSelected(null);
    setCountry(index);
    moveTo({ center, zoom });
    document.querySelector<HTMLElement>('.globe-stage')?.focus({ preventScroll: true });
  };
  const reset = () => {
    pointers.current.clear();
    setCountry(null);
    setSelected(null);
    moveTo(overview);
    document.querySelector<HTMLElement>('.globe-stage')?.focus({ preventScroll: true });
  };
  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (selected !== null) setSelected(null);
    event.currentTarget.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, [event.clientX, event.clientY]);
  };
  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const last = pointers.current.get(event.pointerId);
    if (!last) return;
    const next: Position = [event.clientX, event.clientY];
    const other = [...pointers.current].find(([id]) => id !== event.pointerId)?.[1];
    pointers.current.set(event.pointerId, next);
    if (other) {
      const distance = ([x, y]: Position) => Math.hypot(x - other[0], y - other[1]);
      if (distance(last) > 5) changeZoom(distance(next) / distance(last));
      return;
    }
    const element = event.currentTarget;
    const degrees = 130 / (Math.min(element.clientWidth, element.clientHeight) * camera.current.zoom);
    rotate((last[0] - next[0]) * degrees, (next[1] - last[1]) * degrees);
  };
  const onPointerEnd = (event: PointerEvent<HTMLCanvasElement>) => { pointers.current.delete(event.pointerId); };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' && selected !== null) {
      event.preventDefault();
      closeDetails();
      return;
    }
    if (event.key === 'Escape' && country !== null) { event.preventDefault(); reset(); return; }
    if (event.target !== event.currentTarget) return;
    const actions: Record<string, () => void> = {
      ArrowLeft: () => rotate(-8, 0), ArrowRight: () => rotate(8, 0),
      ArrowUp: () => rotate(0, 8), ArrowDown: () => rotate(0, -8),
      '+': () => changeZoom(1.35), '-': () => changeZoom(1 / 1.35), Home: reset,
    };
    const action = actions[event.key];
    if (action) { event.preventDefault(); action(); }
  };

  return <main className="globe-page">
    <header className="globe-header">
      <Link data-tour="map-back" className="icon-button" to="/" aria-label={copy('Kembali ke perjalanan', 'Back to journey')}><Icon name="back" /></Link>
      <h1 id="main-title" tabIndex={-1}><UiText text="الْخَرِيطَةُ" /></h1>
      <button data-tour="map-reset" className="icon-button" type="button" onClick={reset} aria-label={copy('Lihat seluruh negara', 'Show all countries')}><Icon name="globe" /></button>
    </header>
    <div className="globe-stage" role="region" aria-label={copy('Globe perjalanan', 'Journey globe')} tabIndex={0} onKeyDown={onKeyDown}>
      <canvas className="globe-canvas" ref={canvas} aria-hidden="true" onPointerDown={onPointerDown} onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd} onLostPointerCapture={onPointerEnd} />
      {places.map((port, index) => <button key={`${country ?? "world"}-${port.name}`} ref={node => { pins.current[index] = node; }} hidden
        className="globe-port" type="button" aria-pressed={selected === index} onClick={() => country === null ? focusCountry(index) : setSelected(index)}>{(() => { const src = country === null ? flagUrl(port.name) : landmarkUrl(port.name); return src && <span className="globe-port-float" style={{ '--i': index } as CSSProperties}><img className="globe-port-art" src={src} alt="" width={36} height={36} /><span className="globe-port-shadow" /></span>; })()}<span className="globe-port-label">{port.name}</span></button>)}
      {country !== null && <button type="button" className="globe-country-back" onClick={reset}><Icon name="back" />{copy('Semua negara', 'All countries')} · {countries[country].name}{flagUrl(countries[country].name) && <img className="globe-flag" src={flagUrl(countries[country].name)} alt="" width={24} height={24} />}</button>}
      {country === 0 && provinceUnavailable && <p className="globe-boundary-status" role="status">{copy('Batas provinsi belum tersedia.', 'Province boundaries unavailable.')}</p>}
      {unavailable && <p className="globe-status" role="status">{copy('Peta dasar belum tersedia.', 'Basemap unavailable.')}</p>}
      <div data-tour="map-zoom" className="globe-controls">
        <button className="icon-button" type="button" onClick={() => changeZoom(1.35)} aria-label={copy('Perbesar globe', 'Zoom in')}>+</button>
        <button className="icon-button" type="button" onClick={() => changeZoom(1 / 1.35)} aria-label={copy('Perkecil globe', 'Zoom out')}>−</button>
      </div>
      {selected !== null && <section className="unit-card globe-port-details" ref={details} data-port-index={selected} aria-labelledby="globe-port-title">
        <div className="globe-port-heading">
          <h2 id="globe-port-title" lang="en">{landmarkUrl(places[selected].name) && <img className="globe-landmark" src={landmarkUrl(places[selected].name)} alt="" width={48} height={48} />}{places[selected].name}{country !== null && flagUrl(countries[country].name) && <img className="globe-flag" src={flagUrl(countries[country].name)} alt="" width={24} height={24} />}</h2>
          <button className="icon-button" type="button" onClick={closeDetails} aria-label={copy('Tutup detail pelabuhan', 'Close port details')}><Icon name="cross" /></button>
        </div>
        {places[selected].unit !== undefined ? (() => {
          const unitId = places[selected].unit!;
          const unit = units.find(u => u.id === unitId);
          if (!unit) return null;
          return <ul className="globe-unit-list" role="list"><li>
            <div><b lang="ar">{unit.title.ar}</b><Tr text={unit.title} small /></div>
            {isUnitUnlocked(profile, unitId)
              ? <Link className="md-btn md-btn--secondary" to={`/unit/${unitId}`} aria-label={copy(`Buka wahdah ${places[selected].name}`, `Open ${places[selected].name} unit`)}><UiText text="اِفْتَحْ" /></Link>
              : <span className="locked-caption"><Text text={l('مُقْفَلٌ', 'Terkunci', 'Locked')} /></span>}
          </li></ul>;
        })() : <p className="locked-caption"><Text text={l('غَيْرُ مُتَاحٍ بَعْدُ', 'Belum tersedia', 'Coming later')} /></p>}
      </section>}
    </div>
  </main>;
}
