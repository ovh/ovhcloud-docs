import { useLang, withBase } from '@rspress/core/runtime';
import {
  Children,
  isValidElement,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useState,
} from 'react';
import { underNumber } from './markdown';
import { shadePath, toZones, zoneStyle } from './zones';
import './UiSteps.css';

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

export interface UiStepProps {
  /** The frame's address, as any image of a guide: `/images/…`. */
  frame: string;
  /** What the frame shows, for a reader who cannot see it. */
  alt: string;
  /** The frame's size in pixels: the page keeps its place before it has loaded. */
  width?: number;
  height?: number;
  /** What the step is about: boxes of `[x, y, width, height]`, in % of the frame. */
  zones?: number[][];
  /** The step's text. */
  children?: ReactNode;
}

/**
 * One step of a Console procedure: a capture of the Console with what the
 * step is about lit, and the step's text under it. Used inside `<UiSteps>`.
 */
export function UiStep({
  frame,
  alt,
  width,
  height,
  zones,
  children,
}: UiStepProps) {
  // `.md` export: the text says the step; a frame is nothing to read.
  if (process.env.__SSR_MD__) {
    return (
      <>
        {Children.map(children, (child) =>
          typeof child === 'string' ? underNumber(child) : child,
        )}
      </>
    );
  }

  const boxes = toZones(zones);
  const shade = shadePath(boxes);
  return (
    <div className="ovh-ui-step">
      <div className="ovh-ui-step__frame">
        <img
          src={withBase(frame)}
          alt={alt}
          width={width}
          height={height}
          loading="lazy"
          decoding="async"
        />
        {shade ? (
          <span
            className="ovh-ui-step__shade"
            style={{ clipPath: shade }}
            aria-hidden="true"
          />
        ) : null}
        {boxes.map((box, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed, ordered boxes
            key={i}
            className="ovh-ui-step__ring"
            style={zoneStyle(box)}
            aria-hidden="true"
          />
        ))}
      </div>
      <div className="ovh-ui-step__text">{children}</div>
    </div>
  );
}

/**
 * A Console procedure step by step: one `<UiStep>` per step, shown one at a
 * time under a numbered stepper (‹ 1 2 3 ›, "Step 2 of 3"). The frames come
 * from a tour captured with the tools repo's `scripts/visuals`, whose `place`
 * command prints this block.
 *
 * Until the page runs its scripts, and in print, every step is on the page,
 * one after the other. The `.md` export numbers the steps' texts.
 *
 * Usage:
 *   <UiSteps>
 *   <UiStep frame="/images/…/tour-01.png" alt="…" width={1280} height={850} zones={[[45.4, 56.3, 14.8, 7.7]]}>
 *
 *   The step's text.
 *
 *   </UiStep>
 *   </UiSteps>
 */
export function UiSteps({ children }: { children: ReactNode }) {
  const lang = useLang();
  const [active, setActive] = useState(0);
  // Stepping starts once the buttons can work: without scripts the steps stay a list.
  const [stepping, setStepping] = useState(false);
  useEffect(() => setStepping(true), []);
  // MDX hands over blank strings between the steps: keep the elements.
  const steps = Children.toArray(children).filter(isValidElement);

  // `.md` export: one numbered paragraph per step.
  if (process.env.__SSR_MD__) {
    return (
      <>
        {steps.map((step, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed, ordered steps
          <p key={i}>
            {`${i + 1}. `}
            {step}
          </p>
        ))}
      </>
    );
  }

  const t = STRINGS[(lang as Lang) in STRINGS ? (lang as Lang) : 'en'];
  const total = steps.length;
  const clamp = (i: number) => Math.max(0, Math.min(total - 1, i));
  // At either end the arrow stays focusable (aria-disabled, not disabled), so
  // keyboard focus never drops; the clamp makes its click do nothing.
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
    <div className="ovh-ui-steps" data-stepping={stepping || undefined}>
      {/* biome-ignore lint/a11y/useSemanticElements: a toolbar of buttons */}
      <div
        className="ovh-ui-steps__nav"
        role="group"
        aria-label={t.of(active + 1, total)}
        onKeyDown={onKeyDown}
      >
        <button
          type="button"
          className="ovh-ui-steps__arrow"
          onClick={() => move(-1)}
          aria-disabled={active === 0 || undefined}
          aria-label={t.prev}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={CHEVRON_LEFT} />
          </svg>
        </button>
        <span className="ovh-ui-steps__dots">
          {steps.map((_, i) => (
            <button
              // biome-ignore lint/suspicious/noArrayIndexKey: fixed, ordered steps
              key={i}
              type="button"
              className="ovh-ui-steps__dot"
              aria-current={i === active ? 'step' : undefined}
              aria-label={t.of(i + 1, total)}
              onClick={() => setActive(clamp(i))}
            >
              {i + 1}
            </button>
          ))}
        </span>
        <button
          type="button"
          className="ovh-ui-steps__arrow"
          onClick={() => move(1)}
          aria-disabled={active === total - 1 || undefined}
          aria-label={t.next}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={CHEVRON_RIGHT} />
          </svg>
        </button>
        <span className="ovh-ui-steps__count" aria-live="polite">
          {t.of(active + 1, total)}
        </span>
      </div>
      <ol className="ovh-ui-steps__list">
        {steps.map((step, i) => {
          const away = stepping && i !== active;
          return (
            <li
              // biome-ignore lint/suspicious/noArrayIndexKey: fixed, ordered steps
              key={i}
              className="ovh-ui-steps__item"
              data-active={i === active || undefined}
              aria-hidden={away || undefined}
              inert={away ? true : undefined}
            >
              {step}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default UiSteps;
