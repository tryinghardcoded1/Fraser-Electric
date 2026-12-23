import { ChevronDown, ChevronUp, Layers, Sparkles } from 'lucide-react';
import {
  CAMERA_PRESETS,
  type CameraPresetId,
  type LightingMoodId,
} from '../utils/sceneMath';

interface SceneDockProps {
  open: boolean;
  onToggleOpen: () => void;
  explodeFactor: number;
  onExplodeChange: (value: number) => void;
  cameraPreset: CameraPresetId;
  onCameraPresetChange: (preset: CameraPresetId) => void;
  lightingMood: LightingMoodId;
  onLightingMoodChange: (mood: LightingMoodId) => void;
}

const PRESET_LIST: CameraPresetId[] = ['overview', 'windings', 'insulators', 'blueprint'];
const MOODS: { id: LightingMoodId; label: string; swatch: string }[] = [
  { id: 'studio', label: 'Studio', swatch: '#cbd5e1' },
  { id: 'copper', label: 'Copper', swatch: '#f15a24' },
  { id: 'voltage', label: 'Arc', swatch: '#38bdf8' },
];

export function SceneDock({
  open,
  onToggleOpen,
  explodeFactor,
  onExplodeChange,
  cameraPreset,
  onCameraPresetChange,
  lightingMood,
  onLightingMoodChange,
}: SceneDockProps) {
  return (
    <div className="relative z-20 flex flex-col items-center w-full max-w-[920px] mx-auto px-4">
      <button
        type="button"
        onClick={onToggleOpen}
        aria-expanded={open}
        className="flex items-center gap-2 rounded-t-lg border border-b-0 border-[#111317]/15 dark:border-[#F3F5F7]/15 bg-[#FFFFFF]/95 dark:bg-[#12161B]/95 px-4 py-1.5 text-xs font-medium text-[#111317] dark:text-[#F3F5F7] hover:text-[#D94814] dark:hover:text-[#F15A24] transition-colors whitespace-nowrap shrink-0"
      >
        <Layers className="w-3.5 h-3.5 text-[#D94814] dark:text-[#F15A24]" />
        <span>{open ? 'Hide 3D Controls' : 'Interactive 3D Controls'}</span>
        {open ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
      </button>

      {open && (
        <div
          className="w-full rounded-xl border border-[#111317]/15 dark:border-[#F3F5F7]/15 bg-[#FFFFFF]/96 dark:bg-[#12161B]/96 p-3 sm:p-3.5 shadow-lg mb-14 sm:mb-0"
          role="region"
          aria-label="Interactive 3D scene controls"
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            {/* Exploded assembly slider */}
            <div className="flex items-center gap-3 min-w-[200px] lg:max-w-[240px] flex-1">
              <label
                htmlFor="explode-slider"
                className="text-xs font-medium text-[#4B5360] dark:text-[#B4BCC8] whitespace-nowrap shrink-0"
              >
                Explode
              </label>
              <input
                id="explode-slider"
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={explodeFactor}
                onChange={(e) => onExplodeChange(parseFloat(e.target.value))}
                className="fraser-slider w-full"
              />
              <span className="font-mono text-xs tabular-nums text-[#111317] dark:text-[#F3F5F7] w-9 text-right shrink-0">
                {Math.round(explodeFactor * 100)}%
              </span>
            </div>

            <div className="hidden lg:block h-5 w-px bg-[#111317]/10 dark:bg-[#F3F5F7]/10" />

            {/* Camera view presets */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-1">
              {PRESET_LIST.map((id) => {
                const active = cameraPreset === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onCameraPresetChange(id)}
                    aria-pressed={active}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[34px] ${
                      active
                        ? 'bg-[#D94814] dark:bg-[#F15A24] text-white'
                        : 'text-[#4B5360] dark:text-[#B4BCC8] hover:bg-[#111317]/5 dark:hover:bg-[#F3F5F7]/8 hover:text-[#111317] dark:hover:text-[#F3F5F7]'
                    }`}
                  >
                    {CAMERA_PRESETS[id].label}
                  </button>
                );
              })}
            </div>

            <div className="hidden lg:block h-5 w-px bg-[#111317]/10 dark:bg-[#F3F5F7]/10" />

            {/* Lighting moods */}
            <div className="flex items-center gap-1.5 shrink-0">
              <Sparkles className="w-3.5 h-3.5 text-[#667080] dark:text-[#8B95A4] shrink-0" aria-hidden="true" />
              {MOODS.map((m) => {
                const active = lightingMood === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onLightingMoodChange(m.id)}
                    aria-pressed={active}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 min-h-[34px] ${
                      active
                        ? 'border-[#D94814] dark:border-[#F15A24] bg-[#D94814]/10 dark:bg-[#F15A24]/15 text-[#111317] dark:text-[#F3F5F7]'
                        : 'border-transparent text-[#4B5360] dark:text-[#B4BCC8] hover:bg-[#111317]/5 dark:hover:bg-[#F3F5F7]/8'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/15"
                      style={{ backgroundColor: m.swatch }}
                    />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
