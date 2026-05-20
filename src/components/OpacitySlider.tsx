'use client';

interface Props {
  opacity: number;
  onChange: (v: number) => void;
}

export default function OpacitySlider({ opacity, onChange }: Props) {
  return (
    <div style={{ fontFamily: '"Microsoft YaHei", sans-serif' }}>
      <label className="block text-[10px] tracking-[0.2em] text-white/40 mb-3">
        透明度
      </label>
      <div className="flex items-center gap-3">
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(opacity * 100)}
          onChange={(e) => onChange(Number(e.target.value) / 100)}
          className="w-full h-px appearance-none cursor-pointer bg-white/30
                     [&::-webkit-slider-thumb]:appearance-none
                     [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3
                     [&::-webkit-slider-thumb]:rounded-full
                     [&::-webkit-slider-thumb]:bg-white
                     [&::-webkit-slider-thumb]:border-2
                     [&::-webkit-slider-thumb]:border-white
                     [&::-webkit-slider-thumb]:shadow-[0_0_0_3px_rgba(255,255,255,0.15)]
                     [&::-webkit-slider-thumb]:transition-shadow
                     hover:[&::-webkit-slider-thumb]:shadow-[0_0_0_6px_rgba(255,255,255,0.15)]"
        />
        <span className="text-xs text-white/50 tabular-nums w-9 text-right">
          {Math.round(opacity * 100)}
        </span>
      </div>
    </div>
  );
}
