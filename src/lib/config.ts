// 大连 — 中心坐标
export const DALIAN_CENTER: [number, number] = [121.6147, 38.9140];
export const DEFAULT_ZOOM = 12;

// 图层配置从 layers.json 动态加载，这里定义显示顺序
export interface Period {
  id: string;
  label: string;
  png: string;
  coordinates: [[number, number], [number, number], [number, number], [number, number]];
}

// 按年份排列的图层 ID（对应 layers.json 中的 id）
export const PERIOD_ORDER: { id: string; label: string }[] = [
  { id: '1896', label: '1896' },
  { id: '1899', label: '1899' },
  { id: '1905', label: '1905' },
  { id: '1906', label: '1906' },
  { id: '1906(2)', label: '1906 (2)' },
  { id: '1907', label: '1907' },
  { id: '1909', label: '1909' },
  { id: '1913', label: '1913' },
  { id: '1921', label: '1921' },
  { id: '1927', label: '1927' },
  { id: '1931', label: '1931' },
  { id: "1931'", label: '1931 (2)' },
];

// 底图
export function getBasemapStyle(token: string) {
  return {
    version: 8,
    sources: {
      mapbox: {
        type: 'raster' as const,
        tiles: [`https://api.mapbox.com/styles/v1/mapbox/dark-v11/tiles/{z}/{x}/{y}?access_token=${token}`],
        tileSize: 512,
        attribution: '&copy; Mapbox &copy; OpenStreetMap',
      },
    },
    layers: [
      {
        id: 'basemap',
        type: 'raster' as const,
        source: 'mapbox',
        minzoom: 0,
        maxzoom: 22,
      },
    ],
  };
}
