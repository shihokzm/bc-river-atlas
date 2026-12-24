// TEMPORARY. Shows the design foundation for review. Delete this folder after.
// The folder is named %5Ffoundation because Next.js does not route folders that
// start with "_". The URL is /_foundation.
import Image from 'next/image';
import type { ReactNode } from 'react';
import tokens from '@/design/tokens.json';
import Logo from '@/src/components/Logo';
import {
  GuideDiagram,
  Icon,
  guideDiagramNames,
  kidsIconNames,
  uiIconNames,
} from '@/src/components/icons';
import AttributeButtons from './AttributeButtons';

const SALMON = ['chinook', 'chum', 'coho', 'pink', 'sockeye'];
const LOOKS = ['day-standard', 'day-kids', 'night-standard', 'night-kids'];
const PINS = [
  { name: 'river-pin-desktop', size: 28 },
  { name: 'river-pin-mobile', size: 26 },
  { name: 'river-pin-prompt', size: 27 },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-std-heading kids:text-kids-heading">{title}</h2>
      {children}
    </section>
  );
}

export default function FoundationPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-10 p-4">
      <AttributeButtons />

      {/* Frames, so each one has its own attributes on <html> and its own width. */}
      <Section title="Components: desktop">
        {LOOKS.map((look) => (
          <iframe
            key={look}
            src={`/_foundation/${look}`}
            title={`${look}, desktop`}
            className="h-400 w-full border border-line"
          />
        ))}
      </Section>

      <Section title="Components: phone">
        <div className="flex flex-wrap gap-4">
          {LOOKS.map((look) => (
            <iframe
              key={look}
              src={`/_foundation/${look}`}
              title={`${look}, phone`}
              className="h-211 w-[390px] max-w-full border border-line"
            />
          ))}
        </div>
      </Section>

      <Section title="Logo">
        <div className="self-start bg-sea-light p-4">
          <Logo />
        </div>
        <div className="self-start bg-sky-night p-4">
          <Logo tone="white" />
        </div>
        <div className="flex gap-3">
          <div className="bg-sea-light p-4">
            <Image
              src="/brand/B-chango-mark-ink.svg"
              alt="Mark, ink"
              width={82}
              height={48}
            />
          </div>
          <div className="bg-sky-night p-4">
            <Image
              src="/brand/B-chango-mark-white.svg"
              alt="Mark, white"
              width={82}
              height={48}
            />
          </div>
        </div>
      </Section>

      <Section title="Colours">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {tokens.color.tokens.map(({ name }) => (
            <li key={name} className="text-std-small kids:text-kids-small">
              <div
                className="h-16 rounded-sm border border-line"
                style={{ background: `var(--color-${name})` }}
              />
              {name}
            </li>
          ))}
        </ul>
      </Section>

      {tokens.type.groups
        .filter((group) => group.name !== 'Display')
        .map((group) => (
          <Section key={group.name} title={`Type: ${group.name}`}>
            <ul
              className={`flex flex-col gap-3 ${group.family === 'kids' ? 'font-kids' : 'font-sans'}`}
            >
              {group.styles.map(
                ({ name, fontSize, lineHeight, fontWeight }) => (
                  <li
                    key={name}
                    data-style={name}
                    style={{
                      fontSize: `var(--text-${name})`,
                      lineHeight: `var(--text-${name}--line-height)`,
                      fontWeight: `var(--text-${name}--font-weight)`,
                    }}
                  >
                    {name} 0123456789 ({fontSize} / {lineHeight} / {fontWeight})
                  </li>
                ),
              )}
            </ul>
          </Section>
        ))}

      <Section title="Spacing">
        {tokens.spacing.tokens.map(({ name, value }) => (
          <div
            key={name}
            className="flex items-center gap-3 text-std-small kids:text-kids-small"
          >
            <div
              className="h-4 bg-accent"
              style={{ width: `var(--${name.replace('space', 'spacing')})` }}
            />
            {name} {value}
          </div>
        ))}
      </Section>

      <Section title="Radius and shadows">
        <div className="flex flex-wrap gap-6 text-std-small kids:text-kids-small">
          {tokens.radius.tokens.map(({ name }) => (
            <div
              key={name}
              className="grid h-20 w-32 place-items-center bg-surface-2"
              style={{ borderRadius: `var(--${name})` }}
            >
              {name}
            </div>
          ))}
          <div className="grid h-20 w-32 place-items-center rounded-panel bg-surface shadow-panel">
            panel
          </div>
          <div className="grid h-20 w-32 place-items-center rounded-kids border-3 border-kids-line bg-surface shadow-kids-box">
            kids-box
          </div>
        </div>
      </Section>

      <Section title="Icons: UI">
        <ul className="grid grid-cols-3 gap-4 text-std-meta sm:grid-cols-6 kids:text-kids-meta">
          {uiIconNames.map((name) => (
            <li key={name}>
              <Icon name={name} />
              {name}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Icons: Kids">
        <ul className="grid grid-cols-3 gap-4 text-std-meta sm:grid-cols-6 kids:text-kids-meta">
          {kidsIconNames.map((name) => (
            <li key={name}>
              <Icon name={name} size={48} />
              {name}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="River guide diagrams">
        <div className="grid gap-6 sm:grid-cols-2">
          {guideDiagramNames.map((name) => (
            <div key={name} className="text-std-meta kids:text-kids-meta">
              <GuideDiagram name={name} className="w-full" />
              {name}
            </div>
          ))}
        </div>
      </Section>

      <Section title="Map pins">
        <div className="flex gap-6 self-start bg-land-light p-4">
          {PINS.map(({ name, size }) => (
            <Image
              key={name}
              src={`/map-pins/${name}.svg`}
              alt={name}
              width={size}
              height={size}
            />
          ))}
        </div>
      </Section>

      <Section title="Salmon">
        <div className="grid grid-cols-2 gap-4 text-std-meta sm:grid-cols-3 kids:text-kids-meta">
          {SALMON.map((name) => (
            <div key={name}>
              <Image
                src={`/salmon/${name}.svg`}
                alt={name}
                width={1000}
                height={350}
              />
              {name}
            </div>
          ))}
        </div>
      </Section>
    </main>
  );
}
