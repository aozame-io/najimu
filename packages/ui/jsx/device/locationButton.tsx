/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { wordsOf } from '#core/internal';
import { MapPinIcon } from '#icons';
import { useState, type ReactNode } from '#jsx';

import { Button, type ButtonEmphasis } from '../buttons/button';
import { Icon } from '../icons/icon';
import { VisuallyHidden } from '../layout/layout';
import { lookOf, type LookProps } from '../lib/look';
import { enActions, type ActionWords } from '../words/wordsActions';
import type { CurrentLocation, LocationError } from './location';
import { useCurrentLocation, type CurrentLocationOptions } from './useCurrentLocation';

import s from './device.module.css';

const useWords = /* @__PURE__ */ wordsOf(enActions);

const locationWords = (words: ActionWords): Record<LocationError, string> => ({
  denied: words.locationDenied,
  unavailable: words.locationUnavailable,
  timeout: words.locationTimeout,
  unsupported: words.locationUnsupported,
});

export type LocationButtonProps = LookProps &
  Pick<CurrentLocationOptions, 'accurate' | 'maxAge' | 'source' | 'timeout'> & {
    /** Told where the device is. Nothing is sent: the app decides what to do with it. */
    onLocate: (location: CurrentLocation) => void;
    /** Told why there is no location. The words are shown here already. */
    onError?: (error: LocationError) => void;
    /** Other words for the reasons: `{ denied: 'Type your address below.' }`. */
    errors?: Partial<Record<LocationError, ReactNode>>;
    /** Else `Use current location`. */
    label?: string;
    /** Said to screen readers once it is found: `Location found`. */
    foundLabel?: string;
    /** As in `Button`. */
    emphasis?: ButtonEmphasis;
  };

/** Asks for the location of the device when it is pressed, and says why when there is none. */
export function LocationButton(props: LocationButtonProps) {
  const { onLocate, onError, errors, label, foundLabel, emphasis = 'normal', ...rest } = props;
  const { accurate, maxAge, source, timeout, ...look } = rest;
  const words = useWords();
  const [isFound, setIsFound] = useState(false);
  const { state, error, locate } = useCurrentLocation({
    accurate,
    maxAge,
    source,
    timeout,
    onLocate: (location) => {
      setIsFound(true);
      onLocate(location);
    },
    onError,
  });
  return (
    <span {...lookOf(s['device'], look)}>
      <Button
        emphasis={emphasis}
        busy={state === 'locating'}
        onClick={() => {
          // Empty first, so that it is said again
          setIsFound(false);
          locate();
        }}
      >
        <Icon name={MapPinIcon} />
        {label ?? words.locate}
      </Button>
      <VisuallyHidden status>{isFound ? (foundLabel ?? words.located) : null}</VisuallyHidden>
      {error === undefined ? null : (
        <span className={s['error']} role="alert">
          {errors?.[error] ?? locationWords(words)[error]}
        </span>
      )}
    </span>
  );
}
