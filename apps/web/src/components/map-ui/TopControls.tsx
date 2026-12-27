import Button from '@/src/components/ui/Button';
import Switch from '@/src/components/ui/Switch';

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
    <div className="flex items-center gap-[5px] sm:gap-[10px]">
      <Switch
        label="Kids mode"
        checked={mode === 'kids'}
        onChange={(on) => onModeChange(on ? 'kids' : 'standard')}
      />
      <div className="flex gap-[5px] sm:gap-[10px]">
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
