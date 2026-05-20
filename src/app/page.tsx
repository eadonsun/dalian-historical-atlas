'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import Sidebar from '@/components/Sidebar';
import { PERIOD_ORDER } from '@/lib/config';

const MapView = dynamic(() => import('@/components/MapView'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-black flex items-center justify-center text-white/30" style={{ fontFamily: '"Microsoft YaHei", sans-serif' }}>
      地图加载中…
    </div>
  ),
});

export default function Home() {
  const [activePeriodId, setActivePeriodId] = useState(PERIOD_ORDER[0].id);
  const [opacity, setOpacity] = useState(0.7);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <main className="relative w-full h-screen overflow-hidden bg-black">
      <MapView activePeriodId={activePeriodId} opacity={opacity} />

      <Sidebar
        activePeriodId={activePeriodId}
        opacity={opacity}
        collapsed={collapsed}
        onPeriodChange={setActivePeriodId}
        onOpacityChange={setOpacity}
        onToggle={() => setCollapsed((v) => !v)}
      />

      <div
        className="absolute bottom-3 left-3 z-10 text-[10px] text-white/20"
        style={{ fontFamily: '"Microsoft YaHei", sans-serif' }}
      >
        &copy; OpenStreetMap
      </div>
    </main>
  );
}
