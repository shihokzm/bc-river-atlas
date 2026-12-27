import { useId } from 'react';
import { GuideDiagram, Icon } from '@/src/components/icons';
import Panel from '@/src/components/ui/Panel';
import PanelIconButton from '@/src/components/ui/PanelIconButton';
import { AUTHOR } from '@/src/lib/author';

export type GuideTopic = 'water-level' | 'flow-rate' | 'salmon-records';

type Props = {
  /** The open row, or null when all are closed. */
  open: GuideTopic | null;
  onOpenChange: (open: GuideTopic | null) => void;
  onSourcesClick: () => void;
  onClose: () => void;
};

const TOPICS = [
  {
    name: 'water-level',
    question: 'What is water level?',
    answer: 'The height of the water above a fixed mark at the station.',
    more: 'It is not the depth of the river.',
  },
  {
    name: 'flow-rate',
    question: 'What is flow rate?',
    answer: 'How much water passes the station every second.',
    more: 'It is measured in cubic metres per second (m³/s).',
  },
  {
    name: 'salmon-records',
    question: 'How to read salmon records',
    answer:
      'The year is the last one with a counted fish of that species in the records.',
    more: 'An old year does not mean the salmon are gone.',
  },
] as const;

const row =
  'flex min-h-13 w-full items-center justify-between gap-2 text-left text-std-label focus-visible:outline-2 focus-visible:outline-accent kids:text-kids-title';

export default function GuideAccordion({
  open,
  onOpenChange,
  onSourcesClick,
  onClose,
}: Props) {
  const id = useId();
  return (
    <Panel size="dialog" aria-labelledby={`${id}title`}>
      <div className="flex items-center justify-between gap-2">
        <h2
          id={`${id}title`}
          className="text-std-heading kids:text-kids-heading"
        >
          River guide
        </h2>
        <PanelIconButton icon="close" label="Close" onClick={onClose} />
      </div>
      <div className="divide-y divide-line">
        {TOPICS.map(({ name, question, answer, more }) => {
          const isOpen = open === name;
          return (
            <div key={name}>
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={id + name}
                  onClick={() => onOpenChange(isOpen ? null : name)}
                  className={row}
                >
                  {question}
                  <Icon name={isOpen ? 'chevron-up' : 'chevron-down'} />
                </button>
              </h3>
              <div
                id={id + name}
                hidden={!isOpen}
                className="space-y-3 pb-4 text-std-body text-ink-2 kids:text-kids-body"
              >
                <p>{answer}</p>
                {name === 'water-level' ? (
                  <>
                    <GuideDiagram
                      name="water-level"
                      className="w-full text-ink kids:hidden"
                    />
                    <GuideDiagram
                      name="water-level-kids"
                      className="hidden w-full text-ink kids:block"
                    />
                  </>
                ) : (
                  <GuideDiagram name={name} className="w-full text-ink" />
                )}
                <p>{more}</p>
              </div>
            </div>
          );
        })}
        <button type="button" onClick={onSourcesClick} className={row}>
          Sources and licences
          <Icon name="chevron-right" />
        </button>
        <a
          href={AUTHOR.portfolio}
          target="_blank"
          rel="noopener noreferrer"
          className={row}
        >
          Made by {AUTHOR.name} · Portfolio
          <Icon name="external-link" />
        </a>
      </div>
    </Panel>
  );
}
