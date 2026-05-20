'use client';

import { useRef, useEffect } from 'react';
import { PERIOD_ORDER } from '@/lib/config';
import OpacitySlider from './OpacitySlider';

interface Props {
  activePeriodId: string;
  opacity: number;
  collapsed: boolean;
  onPeriodChange: (id: string) => void;
  onOpacityChange: (v: number) => void;
  onToggle: () => void;
}

export default function Sidebar({
  activePeriodId,
  opacity,
  collapsed,
  onPeriodChange,
  onOpacityChange,
  onToggle,
}: Props) {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-year="${activePeriodId}"]`);
    el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [activePeriodId]);

  const panelWidth = 220;

  return (
    <>
      {/* 展开按钮 — 仅面板收起时显示 */}
      <button
        onClick={onToggle}
        className={`absolute top-4 left-4 z-20 bg-black/80 border border-white/20
                    text-white/60 hover:text-white hover:border-white/50
                    w-8 h-8 flex items-center justify-center
                    backdrop-blur-sm transition-all duration-300
                    ${collapsed ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        style={{ fontFamily: '"Microsoft YaHei", sans-serif' }}
        aria-label="展开面板"
      >
        □
      </button>

      {/* 面板组：标题 + 时间线，上下堆叠，左对齐 */}
      <div
        className={`absolute top-4 left-4 z-10 transition-all duration-500 ease-out
                    ${collapsed
                      ? 'opacity-0 pointer-events-none translate-x-3'
                      : 'opacity-100 translate-x-0'
                    }`}
      >
        {/* 标题模块 */}
        <div
          className="bg-black/80 backdrop-blur-sm border border-white/20 px-6 py-5 mb-2"
          style={{ width: panelWidth, fontFamily: '"Microsoft YaHei", sans-serif' }}
        >
          <h1
            className="text-base tracking-[0.3em] text-white/90 whitespace-nowrap"
            style={{ fontFamily: '"Microsoft YaHei", sans-serif' }}
          >
            大连历史地图集
          </h1>
          <p
            className="text-[9px] tracking-[0.2em] text-white/30 mt-1 whitespace-nowrap"
            style={{ fontFamily: '"Microsoft YaHei", sans-serif' }}
          >
            DALIAN HISTORICAL ATLAS
          </p>
        </div>

        {/* 时间线模块 */}
        <div
          className="bg-black/80 backdrop-blur-sm border border-white/20"
          style={{ width: panelWidth }}
        >
          {/* 标题行 */}
          <div
            className="flex items-center justify-between px-6 pt-5 pb-2"
            style={{ fontFamily: '"Microsoft YaHei", sans-serif' }}
          >
            <span className="text-[10px] tracking-[0.3em] text-white/40">
              时间线
            </span>
            <button
              onClick={onToggle}
              className="text-white/40 hover:text-white transition-colors
                         text-sm leading-none -mr-1"
              aria-label="收起面板"
            >
              ×
            </button>
          </div>

          {/* 时间线列表 */}
          <div
            ref={listRef}
            className="relative overflow-y-auto"
            style={{ maxHeight: '50vh' }}
          >
            <div
              className="absolute left-9 top-0 bottom-0 w-px bg-white/20"
              style={{ transform: 'translateX(-0.5px)' }}
            />

            {PERIOD_ORDER.map((p) => {
              const active = activePeriodId === p.id;
              return (
                <button
                  key={p.id}
                  data-year={p.id}
                  onClick={() => onPeriodChange(p.id)}
                  className={`relative flex items-center w-full text-left
                              transition-all duration-500 ease-out
                              ${active ? 'py-4' : 'py-2'}`}
                  style={{ fontFamily: '"Microsoft YaHei", sans-serif' }}
                >
                  {/* 刻度 + 圆点 */}
                  <div className="relative flex items-center justify-center" style={{ width: 72 }}>
                    <div
                      className={`absolute right-4 transition-all duration-500 ease-out
                                  ${active
                                    ? 'w-4 bg-white'
                                    : 'w-2 bg-white/30'
                                  }`}
                      style={{ height: 1 }}
                    />
                    <div
                      className={`absolute right-4 rounded-full transition-all duration-500 ease-out
                                  ${active
                                    ? 'w-2.5 h-2.5 bg-white border-2 border-white shadow-[0_0_0_4px_rgba(255,255,255,0.15)]'
                                    : 'w-1.5 h-1.5 bg-white/40'
                                  }`}
                      style={{
                        transform: active
                          ? 'translate(2px, 0)'
                          : 'translate(1px, 0)',
                      }}
                    />
                  </div>

                  {/* 年份 */}
                  <span
                    className={`tracking-wider transition-all duration-500 ease-out
                                whitespace-nowrap select-none
                                ${active
                                  ? 'text-white text-2xl font-light'
                                  : 'text-white/40 text-sm font-light'
                                }`}
                    style={{ fontFamily: '"Microsoft YaHei", sans-serif' }}
                  >
                    {p.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 分隔线 */}
          <div className="mx-6 h-px bg-white/10" />

          {/* 透明度 */}
          <div className="px-6 py-4">
            <OpacitySlider opacity={opacity} onChange={onOpacityChange} />
          </div>
        </div>
      </div>
    </>
  );
}
