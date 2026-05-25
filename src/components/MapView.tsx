'use client';

import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl/dist/maplibre-gl-csp';
import type { StyleSpecification } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { DALIAN_CENTER, DEFAULT_ZOOM, getBasemapStyle } from '@/lib/config';

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || '';

interface LayerInfo {
  id: string;
  png: string;
  coordinates: [[number, number], [number, number], [number, number], [number, number]];
}

interface Props {
  activePeriodId: string;
  opacity: number;
}

function reposition(img: HTMLImageElement, coords: LayerInfo['coordinates'], map: maplibregl.Map) {
  if (!img.complete || img.naturalWidth === 0) return;

  const [nw, ne, , sw] = coords;
  const pNW = map.project(nw);
  const pNE = map.project(ne);
  const pSW = map.project(sw);

  const iW = img.naturalWidth;
  const iH = img.naturalHeight;

  const a = (pNE.x - pNW.x) / iW;
  const b = (pNE.y - pNW.y) / iW;
  const c = (pSW.x - pNW.x) / iH;
  const d = (pSW.y - pNW.y) / iH;

  img.style.width = iW + 'px';
  img.style.height = iH + 'px';
  img.style.transform = `matrix(${a}, ${b}, ${c}, ${d}, ${pNW.x}, ${pNW.y})`;
}

export default function MapView({ activePeriodId, opacity }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [layers, setLayers] = useState<LayerInfo[]>([]);
  const [mapReady, setMapReady] = useState(false);
  const opacityRef = useRef(opacity);
  opacityRef.current = opacity;
  const coordsRef = useRef<LayerInfo['coordinates'] | null>(null);

  const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';

  useEffect(() => {
    fetch(`${BASE}/maps/layers.json`)
      .then((r) => r.json())
      .then(setLayers)
      .catch((err) => console.error('加载 layers.json 失败', err));
  }, []);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const container = containerRef.current;

    const map = new maplibregl.Map({
      container,
      style: getBasemapStyle(MAPBOX_TOKEN) as StyleSpecification,
      center: DALIAN_CENTER,
      zoom: DEFAULT_ZOOM,
      attributionControl: false,
    });

    map.addControl(new maplibregl.NavigationControl(), 'bottom-right');

    const img = document.createElement('img');
    img.style.cssText =
      'position:absolute;top:0;left:0;pointer-events:none;z-index:2;transform-origin:0 0';
    container.appendChild(img);
    imgRef.current = img;

    const onMove = () => {
      const coords = coordsRef.current;
      if (!coords) return;
      reposition(img, coords, map);
    };

    map.on('move', onMove);
    map.on('resize', onMove);
    map.on('load', () => { setMapReady(true); onMove(); });

    mapRef.current = map;

    return () => {
      map.remove(); mapRef.current = null;
      img.remove(); imgRef.current = null;
    };
  }, []);

  // 切换时期：先隐藏，图片加载完后再显示 + 重定位
  useEffect(() => {
    if (!mapReady || layers.length === 0) return;
    const layer = layers.find((l) => l.id === activePeriodId);
    if (!layer) return;

    coordsRef.current = layer.coordinates;
    const img = imgRef.current;
    if (!img) return;

    img.style.visibility = 'hidden';
    img.style.opacity = String(opacityRef.current);

    const onLoad = () => {
      img.style.visibility = '';
      const map = mapRef.current;
      if (map) reposition(img, layer.coordinates, map);
    };

    img.onload = onLoad;
    img.onerror = () => { img.style.visibility = ''; };
    img.src = `${BASE}${layer.png}`;

    // 缓存命中时 onload 可能不触发
    if (img.complete && img.naturalWidth > 0) onLoad();
  }, [mapReady, activePeriodId, layers]);

  useEffect(() => {
    if (imgRef.current) imgRef.current.style.opacity = String(opacity);
  }, [opacity]);

  return <div ref={containerRef} className="w-full h-full bg-stone-900" />;
}
