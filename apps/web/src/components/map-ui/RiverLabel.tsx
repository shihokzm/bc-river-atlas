import { useState, type MouseEvent } from 'react';
import { Icon } from '@/src/components/icons';

type Props = {
  /** The page finds the label by it, to give the focus back. */
  id?: string;
  name: string;
  onClick: () => void;
  /** Under the pointer, or just pressed. */
  active?: boolean;
};

export default function RiverLabel({
  id,
  name,
  onClick,
  active = false,
}: Props) {
  // Where the label was pressed. The key starts the ring again on every press.
  const [press, setPress] = useState<{ x: number; y: number; key: number }>();

  function handleClick(e: MouseEvent<HTMLButtonElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    // The keyboard gives no position: use the middle.
    const byKeyboard = e.detail === 0;
    setPress({
      x: byKeyboard ? box.width / 2 : e.clientX - box.left,
      y: byKeyboard ? box.height / 2 : e.clientY - box.top,
      key: e.timeStamp,
    });
    onClick();
  }

  return (
    // 36px high on a phone. The invisible border makes it 44px to press.
    <button
      type="button"
      onClick={handleClick}
      data-river={id}
      data-active={active || undefined}
      className="group relative inline-flex h-9 items-center gap-2 rounded-sm bg-surface pr-[7px] pl-[14px] text-std-label tracking-[-0.02em] whitespace-nowrap text-ink shadow-panel transition duration-100 after:absolute after:-inset-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-safe:active:scale-95 data-active:bg-ink data-active:text-surface data-active:ring-2 data-active:ring-surface motion-reduce:transition-none sm:h-12 sm:gap-3 sm:rounded-md sm:pr-[9px] sm:pl-4 sm:text-std-title kids:gap-1 kids:rounded-kids kids:border-3 kids:border-kids-line kids:pr-[14px] kids:text-kids-title kids:shadow-kids-box kids:data-active:bg-kids-fill kids:data-active:text-kids-on kids:data-active:ring-0 kids:sm:gap-3 short:h-9 short:gap-2 short:pr-[9px] short:pl-3 short:text-std-label"
    >
      {/* Standard: once, when the map opens, to show that the names can be pressed. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 motion-safe:animate-label-ring rounded-[inherit] opacity-0 outline-2 outline-accent kids:hidden"
      />
      {name}
      <span className="flex size-[22px] items-center justify-center rounded-full bg-accent text-on-accent group-data-active:bg-surface group-data-active:text-ink sm:size-[30px] kids:size-4 not-kids:short:size-[22px] kids:bg-transparent kids:text-current kids:group-data-active:bg-transparent kids:group-data-active:text-current">
        <Icon
          name="arrow-right"
          className="size-[14px] sm:size-[18px] kids:hidden"
        />
        <Icon name="river-chevron" size={16} className="hidden kids:block" />
      </span>
      {press && (
        <span
          key={press.key}
          aria-hidden="true"
          style={{ left: press.x, top: press.y }}
          className="pointer-events-none absolute -m-8 size-16 motion-safe:animate-press-ring rounded-full border-2 border-ink opacity-0"
        />
      )}
    </button>
  );
}
