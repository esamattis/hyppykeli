import "./SpeedPresets.css";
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
        <div class="SpeedPresets presets m-0">
            {presets.map((preset) => (
                <Button
                    class="text-rem-0-7 p-1"
                    type="button"
                    onClick={() => onSelect(preset.value)}
                >
                    {preset.label}
                    <span class="preset-speed text-rem-0-6 font-normal">
                        {preset.value} km/h
                    </span>
                </Button>
            ))}
        </div>
    );
}
