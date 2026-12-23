import { Button } from "#app/shared/Button.tsx";

interface SpeedPresetsProps {
    onSelect: (speedKmh: number) => void;
}

const presets = [
    { label: "FS", value: 180 },
    { label: "Freefly", value: 240 },
    { label: "Wingsuit", value: 80 },
];

export function SpeedPresets({ onSelect }: SpeedPresetsProps) {
    return (
        <div class="SpeedPresets presets col-span-full m-0 grid grid-cols-3 gap-1">
            {presets.map((preset) => (
                <Button
                    class="min-h-10 min-w-0 p-1 text-xs text-text"
                    type="button"
                    onClick={() => onSelect(preset.value)}
                >
                    {preset.label}
                    <span class="preset-speed block text-2xs font-normal whitespace-nowrap">
                        {preset.value} km/h
                    </span>
                </Button>
            ))}
        </div>
    );
}
