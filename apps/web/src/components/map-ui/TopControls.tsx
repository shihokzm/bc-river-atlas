import Button from '@/src/components/ui/Button';
import SegmentedControl from '@/src/components/ui/SegmentedControl';

type Mode = 'standard' | 'kids';
type Theme = 'day' | 'night';

type Props = {
  mode: Mode;
  onModeChange: (mode: Mode) => void;
  theme: Theme;
  /** Called with the theme to change to. */
  onThemeChange: (theme: Theme) => void;
  aboutOpen: boolean;
  onAboutClick: () => void;
};

const MODES = [
  { value: 'standard', label: 'Standard' },
  { value: 'kids', label: 'Kids' },
] as const;

export default function TopControls({
  mode,
  onModeChange,
  theme,
  onThemeChange,
  aboutOpen,
  onAboutClick,
}: Props) {
  const isDay = theme === 'day';
  return (
    // On a phone the switch drops under the two buttons.
    <div className="flex flex-col-reverse items-end gap-[10px] sm:flex-row sm:items-center">
      <SegmentedControl
        label="Mode"
        options={MODES}
        value={mode}
        onChange={onModeChange}
        look="ink"
      />
      <div className="flex gap-[10px]">
        <Button
          variant="icon"
          icon={isDay ? 'moon' : 'sun'}
          label={isDay ? 'Switch to night' : 'Switch to day'}
          onClick={() => onThemeChange(isDay ? 'night' : 'day')}
        />
        <Button
          variant="icon"
          icon="info"
          label="About"
          active={aboutOpen}
          aria-haspopup="dialog"
          aria-expanded={aboutOpen}
          onClick={onAboutClick}
        />
      </div>
    </div>
  );
}
