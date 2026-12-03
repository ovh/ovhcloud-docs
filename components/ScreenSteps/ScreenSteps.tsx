import { useLang } from '@rspress/core/runtime';
import {
  Children,
  isValidElement,
  type KeyboardEvent,
  type ReactNode,
  useState,
} from 'react';
import './ScreenSteps.css';

type Lang = 'fr' | 'en' | 'de' | 'es' | 'it' | 'pl' | 'pt';

const STRINGS: Record<
  Lang,
  { of: (n: number, total: number) => string; prev: string; next: string }
> = {
  fr: {
    of: (n, t) => `Étape ${n} sur ${t}`,
    prev: 'Étape précédente',
    next: 'Étape suivante',
  },
  en: {
    of: (n, t) => `Step ${n} of ${t}`,
    prev: 'Previous step',
    next: 'Next step',
  },
  de: {
    of: (n, t) => `Schritt ${n} von ${t}`,
    prev: 'Vorheriger Schritt',
    next: 'Nächster Schritt',
  },
  es: {
    of: (n, t) => `Paso ${n} de ${t}`,
    prev: 'Paso anterior',
    next: 'Paso siguiente',
  },
  it: {
    of: (n, t) => `Passaggio ${n} di ${t}`,
    prev: 'Passaggio precedente',
    next: 'Passaggio successivo',
  },
  pl: {
    of: (n, t) => `Krok ${n} z ${t}`,
    prev: 'Poprzedni krok',
    next: 'Następny krok',
  },
  pt: {
    of: (n, t) => `Passo ${n} de ${t}`,
    prev: 'Passo anterior',
    next: 'Passo seguinte',
  },
};

const CHEVRON_LEFT = 'm15 18-6-6 6-6';
const CHEVRON_RIGHT = 'm9 18 6-6-6-6';

/**
 * One illustration per step of a numbered list, shown one at a time with a
 * numbered stepper above it (‹ 1 2 3 ›, "Step 2 of 3"). The numbered dots echo
 * the list next to it, so it reads as one walkthrough and never as a second
 * row of tabs. Every screen sits in the same grid cell: the block keeps the
 * height of its tallest screen and the text beside it does not jump.
 *
 * Usage: one child per step, in order.
 *   <ScreenSteps>
 *     <WebmailScreen … />
 *     <WebmailScreen … />
 *   </ScreenSteps>
 */
export function ScreenSteps({ children }: { children: ReactNode }) {
  const lang = useLang();
  const [active, setActive] = useState(0);
  // MDX wraps nothing here, but keep only real elements (no blank strings).
  const steps = Children.toArray(children).filter(isValidElement);

  // `.md` export: the steps already describe each screen.
  if (process.env.__SSR_MD__) return <>{steps}</>;

  const t = STRINGS[(lang as Lang) in STRINGS ? (lang as Lang) : 'en'];
  const total = steps.length;
  const clamp = (i: number) => Math.max(0, Math.min(total - 1, i));
  const go = (i: number) => setActive(clamp(i));
  // Relative moves read the current step, not the one this render saw. At
  // either end the arrow stays focusable (aria-disabled, not disabled) and
  // the clamp turns its click into a no-op, so keyboard focus never drops.
  const move = (delta: number) => setActive((a) => clamp(a + delta));
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      move(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      move(1);
    }
  };

  return (
    <div className="ovh-screen-steps">
      {/* biome-ignore lint/a11y/useSemanticElements: a toolbar of buttons */}
      <div
        className="ovh-screen-steps__nav"
        role="group"
        aria-label={t.of(active + 1, total)}
        onKeyDown={onKeyDown}
      >
        <button
          type="button"
          className="ovh-screen-steps__arrow"
          onClick={() => move(-1)}
          aria-disabled={active === 0 || undefined}
          aria-label={t.prev}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={CHEVRON_LEFT} />
          </svg>
        </button>
        <span className="ovh-screen-steps__dots">
          {steps.map((_, i) => (
            <button
              // biome-ignore lint/suspicious/noArrayIndexKey: fixed, ordered steps
              key={i}
              type="button"
              className="ovh-screen-steps__dot"
              aria-current={i === active ? 'step' : undefined}
              aria-label={t.of(i + 1, total)}
              onClick={() => go(i)}
            >
              {i + 1}
            </button>
          ))}
        </span>
        <button
          type="button"
          className="ovh-screen-steps__arrow"
          onClick={() => move(1)}
          aria-disabled={active === total - 1 || undefined}
          aria-label={t.next}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={CHEVRON_RIGHT} />
          </svg>
        </button>
        <span className="ovh-screen-steps__count" aria-live="polite">
          {t.of(active + 1, total)}
        </span>
      </div>
      <div className="ovh-screen-steps__stage">
        {steps.map((step, i) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed, ordered steps
            key={i}
            className="ovh-screen-steps__slide"
            data-active={i === active || undefined}
            aria-hidden={i !== active}
            inert={i !== active ? true : undefined}
          >
            {step}
          </div>
        ))}
      </div>
    </div>
  );
}

export default ScreenSteps;
