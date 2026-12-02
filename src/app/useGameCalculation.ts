import { useEffect, useState } from 'react';
import type { GameState, ResolutionPreview, WinCheckpoint, WinEvaluation } from '../domain/types';
import { useApp } from './AppProvider';

type Result<T> = { value: T | null; loading: boolean };
export function useGameCalculation(
  game: GameState,
  kind: 'resolvePhase',
  enabled: boolean,
): Result<ResolutionPreview>;
export function useGameCalculation(
  game: GameState,
  kind: 'evaluateWin',
  enabled: boolean,
  checkpoint?: WinCheckpoint,
): Result<WinEvaluation>;
export function useGameCalculation(
  game: GameState,
  kind: 'resolvePhase' | 'evaluateWin',
  enabled: boolean,
  checkpoint: WinCheckpoint = 'manual',
): Result<ResolutionPreview | WinEvaluation> {
  const app = useApp();
  const [stored, setValue] = useState<{
      gameId: string;
      revision: number;
      kind: string;
      checkpoint: WinCheckpoint;
      session: typeof app.session;
      value: ResolutionPreview | WinEvaluation;
    } | null>(null),
    [loading, setLoading] = useState(false);
  useEffect(() => {
    setValue(null);
    if (!enabled) {
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    const request =
      kind === 'resolvePhase'
        ? app.compute('resolvePhase', { state: game }, { signal: controller.signal })
        : app.compute('evaluateWin', { state: game, checkpoint }, { signal: controller.signal });
    void request
      .then((result) => {
        if (!controller.signal.aborted)
          setValue({
            gameId: game.id,
            revision: game.revision,
            kind,
            checkpoint,
            session: app.session,
            value: result,
          });
      })
      .catch((error) => {
        if (!controller.signal.aborted) app.report(error);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
    // A revision pins the entire immutable game; presentation/context renders do not recompute it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.id, game.revision, kind, checkpoint, enabled, app.session]);
  const value =
    enabled &&
    stored?.gameId === game.id &&
    stored.revision === game.revision &&
    stored.kind === kind &&
    stored.checkpoint === checkpoint &&
    stored.session === app.session
      ? stored.value
      : null;
  return { value, loading };
}
