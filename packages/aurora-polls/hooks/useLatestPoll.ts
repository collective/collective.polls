/**
 * The newest poll of a site section, found in the browser.
 * @module hooks/useLatestPoll
 */

import { useEffect, useState } from 'react';
import { fetchLatestPoll, type LatestPoll } from '../helpers/api';

export interface UseLatestPollResult {
  /** Path of the poll found, `null` when there is none. */
  path: string | null;
  /** Title of the poll found. */
  title: string | null;
  loaded: boolean;
}

/**
 * The newest open poll below a folder, or the newest closed one when none is
 * open and `showClosed` asks for it.
 *
 * @param context The content the block is in: the search starts from its navigation root.
 * @param showClosed Fall back to the newest closed poll.
 * @param enabled Search at all; off when the block shows a chosen poll.
 */
export function useLatestPoll(
  context: string,
  showClosed: boolean,
  enabled: boolean,
): UseLatestPollResult {
  const [found, setFound] = useState<UseLatestPollResult>({
    path: null,
    title: null,
    loaded: false,
  });

  useEffect(() => {
    if (!enabled) return undefined;
    const controller = new AbortController();
    const search = async () => {
      let latest: LatestPoll | null = await fetchLatestPoll(
        context,
        'open',
        controller.signal,
      );
      if (!latest && showClosed) {
        latest = await fetchLatestPoll(context, 'closed', controller.signal);
      }
      return latest;
    };
    search().then(
      (latest) =>
        setFound({
          path: latest?.path ?? null,
          title: latest?.title ?? null,
          loaded: true,
        }),
      () => {
        if (!controller.signal.aborted)
          setFound({ path: null, title: null, loaded: true });
      },
    );
    return () => controller.abort();
  }, [context, showClosed, enabled]);

  return found;
}

export default useLatestPoll;
