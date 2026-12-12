import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp, type Preset } from '../app/AppProvider';
import { useDraft } from '../app/useDraft';
import {
  countRoles,
  defaultCounts,
  makeAllocation,
  setupDraftId,
  setupRouteKey,
  legacySetupDraftId,
} from '../app/setup';
import { newId } from '../app/utilities';
import { manualScenario } from '../data/manual-scenario';
import { validateSetup } from '../domain';
import type { GameMode, ScenarioDefinition } from '../domain/types';
import type { StoredDocument } from '../storage/types';
import { Badge, Button, Field, PageTitle } from '../ui/components';
import { Icon, TeamSymbol } from '../ui/Icons';
import { usePrefs } from '../ui/preferences';
import { engineMessage, issueContext } from '../ui/engineMessages';
import { RolePicker } from './setup/RolePicker';
import { findProjectScenario, projectScenarios } from './catalog/builtins';
import { SetupDraftRecovery } from './setup/SetupDraftRecovery';
import { validSetupDraft, type SetupDraft } from './setup/setupRecovery';
import {
  buildManualAllocation,
  fillManualAllocation,
  type ManualRoleAssignment,
} from './setup/manualAllocation';
import { createManualAssignmentDraft, manualAssignmentMatches } from './setup/manualAssignmentDraft';
import { ManualAssignmentEditor } from './setup/ManualAssignmentEditor';
import { roleOrigin } from '../domain/composition';
import { roleControlText } from '../ui/role-origin';
import { sameJson } from '../domain/safety';
import { createSetupBuilderRequest } from './setup/setupBuilderRequest';
import { withSetupBuilderRequest } from './setup/setupBuilderTransfer';
import { setupBuilderPath, setupOriginOf } from './setup/setupBuilderRoutes';
import './setup-scenario-intent.css';
const keyOf = (s: ScenarioDefinition) => `${s.id}@${s.version}`;
const setupSteps = ['rules', 'roles', 'players', 'review'] as const;
type SetupStep = (typeof setupSteps)[number];

export function SetupPage({
  navigate,
  copyId,
  favoriteId,
  groupId,
  task,
  initialStep,
  initialScenarioKey,
}: {
  navigate: (path: string) => void;
  copyId?: string;
  favoriteId?: string;
  groupId?: string;
  task?: 'distributor';
  initialStep?: 'roles';
  initialScenarioKey?: string;
}) {
  const app = useApp();
  const { t, n, prefs } = usePrefs();
  const source = app.games.find((g) => g.id === copyId);
  const requestedFavorite =
    !copyId && favoriteId ? app.presets.find((preset) => preset.id === favoriteId) : undefined;
  const requestedGroup =
    !copyId && !favoriteId && groupId ? app.groups.find((group) => group.id === groupId) : undefined;
  const originKey = setupRouteKey(copyId, favoriteId, task, groupId);
  const draftId = setupDraftId(copyId, favoriteId, task, groupId);
  const legacyId = legacySetupDraftId(copyId, favoriteId, task, groupId);
  const requestedCandidates =
    !copyId && !favoriteId && !groupId && !task && initialScenarioKey
      ? [manualScenario, ...projectScenarios, ...app.scenarios.map((entry) => entry.value)].filter(
          (entry) => keyOf(entry) === initialScenarioKey,
        )
      : [];
  const ambiguousScenarioIntent = requestedCandidates.length > 1;
  const requestedScenario = ambiguousScenarioIntent ? undefined : requestedCandidates[0];
  const initialPreset =
    requestedScenario?.presets.find((preset) => preset.playerCount === 10) || requestedScenario?.presets[0];
  const initialPlayerCount = initialPreset?.playerCount ?? 10;
  const draft = useDraft<SetupDraft>(
    draftId,
    () => ({
      name: source
        ? `${t('کپی', 'Copy')} ${source.name}`
        : requestedFavorite?.value.name || requestedGroup?.value.name || t('بازی جدید', 'New game'),
      scenarioKey: source
        ? keyOf(source.scenario)
        : requestedFavorite
          ? `${requestedFavorite.value.scenarioId}@${requestedFavorite.value.scenarioVersion}`
          : keyOf(requestedScenario || manualScenario),
      mode:
        source?.mode ||
        (task === 'distributor' && !copyId && !favoriteId && !groupId
          ? 'distributor'
          : initialPreset
            ? 'standard'
            : 'custom'),
      presetId: source?.presetId || initialPreset?.id || null,
      players: source
        ? source.players.map(({ id, name }) => ({ id, name }))
        : requestedGroup
          ? requestedGroup.value.players.map((player) => ({ ...player }))
          : Array.from({ length: requestedFavorite?.value.playerCount ?? initialPlayerCount }, (_, i) => ({
              id: newId('player'),
              name: `${t('بازیکن', 'Player')} ${i + 1}`,
            })),
      counts: source
        ? countRoles(source.players)
        : requestedFavorite
          ? { ...requestedFavorite.value.roleCounts }
          : requestedGroup
            ? defaultCounts(manualScenario, requestedGroup.value.players.length)
            : initialPreset
              ? Object.fromEntries(initialPreset.roles.map((role) => [role.roleId, role.count]))
              : requestedScenario
                ? defaultCounts(requestedScenario, initialPlayerCount)
                : { citizen: 7, mafia: 3, independent: 0 },
      method: 'random',
      favoriteId: requestedFavorite?.id ?? null,
      favoriteRevision: requestedFavorite?.revision ?? null,
      ...(requestedGroup
        ? { groupId: requestedGroup.id, groupName: requestedGroup.value.name, groupScenarioChosen: false }
        : {}),
    }),
    validSetupDraft,
  );
  const [busy, setBusy] = useState(false);
  const [savingScenarioIntent, setSavingScenarioIntent] = useState(false);
  const [scenarioIntentDismissed, setScenarioIntentDismissed] = useState(false);
  const [recovering, setRecovering] = useState(false);
  const recoveringRef = useRef(false);
  const [quickStep, setQuickStep] = useState<SetupStep>(initialStep || 'rules');
  const [focusStep, setFocusStep] = useState<SetupStep | null>(null);
  const rulesRef = useRef<HTMLElement>(null),
    rolesRef = useRef<HTMLElement>(null),
    playersRef = useRef<HTMLElement>(null),
    reviewRef = useRef<HTMLElement>(null);
  const quick = prefs.usageMode === 'quick';
  const beginner = prefs.usageMode === 'beginner';
  useEffect(() => {
    if (!focusStep) return;
    const target = { rules: rulesRef, roles: rolesRef, players: playersRef, review: reviewRef }[focusStep]
      .current;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'start', behavior: 'instant' });
    setFocusStep(null);
  }, [focusStep, quickStep]);
  const openStep = (step: SetupStep) => {
    setQuickStep(step);
    setFocusStep(step);
  };
  const scope = useMemo(
    () => ({ store: app.store, session: app.session, originKey }),
    [app.store, app.session, originKey],
  );
  const current = useRef(scope),
    mounted = useRef(true),
    inFlight = useRef(false);
  current.current = scope;
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const isCurrent = () => mounted.current && current.current === scope;
  useEffect(() => {
    recoveringRef.current = false;
    setRecovering(false);
  }, [scope]);
  const d = draft.value;
  const requestedScenarioPending =
    !!initialScenarioKey &&
    !copyId &&
    !favoriteId &&
    !groupId &&
    !task &&
    !scenarioIntentDismissed &&
    (!requestedScenario || d.scenarioKey !== keyOf(requestedScenario));
  const available = useMemo(() => {
    // A recovered draft keeps its exact definition and deck. Retired exercises
    // are not offered when creating a fresh game and never replace user data.
    const retained = findProjectScenario(d.scenarioKey);
    const map = new Map(
      [
        manualScenario,
        ...projectScenarios,
        ...(retained ? [retained] : []),
        ...app.scenarios.map((entry) => entry.value),
        ...(source ? [source.scenario] : []),
      ].map((definition) => [keyOf(definition), definition]),
    );
    return [...map.values()];
  }, [app.scenarios, source, d.scenarioKey]);
  const scenario = available.find((entry) => keyOf(entry) === d.scenarioKey) || manualScenario;
  const scenarioMissing = keyOf(scenario) !== d.scenarioKey;
  const knownRoleIds = new Set(scenario.roles.map((role) => role.id));
  const unrecognizedCounts = scenarioMissing
    ? []
    : Object.entries(d.counts).filter(([id]) => !knownRoleIds.has(id));
  const unrecognizedTotal = unrecognizedCounts.reduce((sum, [, copies]) => sum + copies, 0);
  const favorite = app.presets.find((preset) => preset.id === d.favoriteId);
  const favoriteStale = !!d.favoriteId && (!favorite || favorite.revision !== d.favoriteRevision);
  const requestedMissing = !!favoriteId && !copyId && !requestedFavorite && !d.favoriteId;
  const requestedGroupMissing = !!groupId && !copyId && !favoriteId && !requestedGroup && !d.groupId;
  const set = (change: Partial<SetupDraft>, reviewed = false) => {
    if (
      !isCurrent() ||
      (inFlight.current && !reviewed) ||
      recoveringRef.current ||
      !draft.ready ||
      draft.conflict ||
      app.saving
    )
      return;
    draft.update({ ...d, ...change });
  };
  const count = d.players.length,
    total = Object.values(d.counts).reduce((a, b) => a + b, 0);
  const manualCurrent =
    !!d.manualAssignment && manualAssignmentMatches(d.manualAssignment, d.scenarioKey, d.players, d.counts);
  const manualResult = manualCurrent
    ? buildManualAllocation(d.players, d.counts, d.manualAssignment!.assignments)
    : null;
  const manualReviewable =
    !manualCurrent &&
    !!d.manualAssignment &&
    d.manualAssignment.scenarioKey !== d.scenarioKey &&
    d.manualAssignment.assignments.some((entry) => !!entry.roleId) &&
    manualAssignmentMatches(
      { ...d.manualAssignment, scenarioKey: d.scenarioKey },
      d.scenarioKey,
      d.players,
      d.counts,
    ) &&
    fillManualAllocation(d.players, d.counts, d.manualAssignment.assignments).ok;
  const keepManualChoices = () => {
    if (!manualReviewable || !validation.valid || total !== count) return;
    set({
      manualAssignment: createManualAssignmentDraft(
        d.scenarioKey,
        d.players,
        d.counts,
        d.manualAssignment!.assignments,
      ),
    });
  };
  const restartManual = () => {
    if (!validation.valid || total !== count) return;
    set({ manualAssignment: createManualAssignmentDraft(d.scenarioKey, d.players, d.counts) });
  };
  const setManualChoices = (assignments: readonly ManualRoleAssignment[]) => {
    if (manualCurrent)
      set({ manualAssignment: createManualAssignmentDraft(d.scenarioKey, d.players, d.counts, assignments) });
  };
  const fillManual = () => {
    if (
      !manualCurrent ||
      !isCurrent() ||
      inFlight.current ||
      recoveringRef.current ||
      !draft.ready ||
      draft.conflict ||
      app.saving
    )
      return;
    const result = fillManualAllocation(d.players, d.counts, d.manualAssignment!.assignments);
    if (result.ok) setManualChoices(result.allocation);
    else
      app.notify(
        'انتخاب‌های قبلی با ترکیب فعلی سازگار نیستند. نقش‌ها و تعداد کارت‌ها را بررسی کن.',
        'The existing choices do not fit this deck. Review the roles and card counts.',
        'warn',
      );
  };
  const deckAllocation = useMemo(() => {
    try {
      return makeAllocation(d.players, d.counts, 'ordered');
    } catch {
      return [];
    }
  }, [d.players, d.counts]);
  const allocation =
    d.method === 'manual' ? (manualResult?.ok ? [...manualResult.allocation] : []) : deckAllocation;
  const seats = d.players.map((p, i) => ({ number: i + 1, playerId: p.id }));
  const validation = validateSetup(scenario, {
    mode: d.mode,
    presetId: d.presetId,
    players: d.players,
    seats,
    allocation: deckAllocation,
  });
  const compositionBlocked =
    busy ||
    recovering ||
    app.saving ||
    draft.conflict ||
    requestedMissing ||
    requestedGroupMissing ||
    requestedScenarioPending ||
    (!!d.groupId && d.groupScenarioChosen === false) ||
    scenarioMissing ||
    !d.name.trim() ||
    !validation.valid ||
    total !== count;
  const creationBlocked = compositionBlocked || (d.method === 'manual' && !manualResult?.ok);
  const changeCount = (value: number) => {
    if (!Number.isSafeInteger(value) || value < 1 || value > 1000) return;
    const players = d.players.slice(0, value);
    while (players.length < value)
      players.push({ id: newId('player'), name: `${t('بازیکن', 'Player')} ${players.length + 1}` });
    set({ players });
  };
  const selectScenario = (key: string) => {
    const next = available.find((s) => keyOf(s) === key);
    if (!next) return;
    const matchingPreset = next.presets.find((preset) => preset.playerCount === count);
    if (matchingPreset) {
      applyStandard(matchingPreset.id, next);
      return;
    }
    set({
      scenarioKey: key,
      presetId: null,
      mode: d.mode === 'standard' ? 'custom' : d.mode,
      counts: defaultCounts(next, count),
      favoriteId: null,
      favoriteRevision: null,
      groupScenarioChosen: true,
    });
  };
  const applyStandard = (
    id: string,
    definition = scenario,
    mode: 'standard' | 'distributor' = d.mode === 'distributor' ? 'distributor' : 'standard',
  ) => {
    const preset = definition.presets.find((p) => p.id === id);
    if (!preset || (d.groupId && preset.playerCount !== count)) return;
    const players = d.players.slice(0, preset.playerCount);
    while (players.length < preset.playerCount)
      players.push({ id: newId('player'), name: `${t('بازیکن', 'Player')} ${players.length + 1}` });
    set({
      scenarioKey: keyOf(definition),
      presetId: mode === 'standard' ? id : null,
      mode,
      players,
      counts: Object.fromEntries(preset.roles.map((r) => [r.roleId, r.count])),
      favoriteId: null,
      favoriteRevision: null,
      groupScenarioChosen: true,
    });
  };
  const finishScenarioIntent = async (apply: boolean) => {
    if (
      !isCurrent() ||
      inFlight.current ||
      recoveringRef.current ||
      !draft.ready ||
      draft.conflict ||
      app.saving
    )
      return;
    if (apply) {
      if (!requestedScenario) return;
      selectScenario(keyOf(requestedScenario));
    }
    inFlight.current = true;
    setSavingScenarioIntent(true);
    setBusy(true);
    try {
      if (!(await draft.flush()) || !isCurrent()) return;
      setScenarioIntentDismissed(true);
      navigate('/new');
    } finally {
      inFlight.current = false;
      if (isCurrent()) {
        setBusy(false);
        setSavingScenarioIntent(false);
      }
    }
  };
  const openBuilder = async (resume = false) => {
    if (
      !isCurrent() ||
      !app.store ||
      !app.session ||
      !draft.ready ||
      draft.conflict ||
      inFlight.current ||
      recoveringRef.current ||
      app.saving ||
      (scenarioMissing && !(resume && d.builderRequest))
    )
      return;
    inFlight.current = true;
    setBusy(true);
    try {
      const request =
        resume && d.builderRequest
          ? d.builderRequest
          : createSetupBuilderRequest(scenario, newId('setup-edit'), newId('scenario'));
      const candidate = resume && d.builderRequest ? structuredClone(d) : withSetupBuilderRequest(d, request);
      if (!draft.update(candidate) || !(await draft.flush()) || !isCurrent()) return;
      const stored = await app.store.read<SetupDraft>(app.session, 'settings', draftId);
      if (!isCurrent() || !stored || !sameJson(stored.value, candidate)) return;
      navigate(setupBuilderPath(setupOriginOf(copyId, favoriteId, task, groupId), request.id));
    } catch (error) {
      if (isCurrent()) app.report(error);
    } finally {
      inFlight.current = false;
      if (isCurrent()) setBusy(false);
    }
  };
  const create = async () => {
    if (creationBlocked || inFlight.current || recoveringRef.current || (quick && quickStep !== 'review'))
      return;
    inFlight.current = true;
    setBusy(true);
    try {
      if (!(await draft.flush()) || !isCurrent()) return;
      const game = await app.create({
        name: d.name,
        scenario,
        mode: d.mode,
        presetId: d.presetId,
        players: d.players,
        seats,
      });
      if (!game) return;
      const assigned = await app.command(game, {
        type: 'set-allocation',
        allocation: d.method === 'manual' ? allocation : makeAllocation(d.players, d.counts, d.method),
        method: d.method,
      });
      if (isCurrent()) navigate(`/game/${(assigned || game).id}`);
    } finally {
      inFlight.current = false;
      if (isCurrent()) setBusy(false);
    }
  };
  const applyFavorite = (record: StoredDocument<Preset>, reviewed = false) => {
    if (d.groupId && record.value.playerCount !== count) return;
    const players = d.players.slice(0, record.value.playerCount);
    while (players.length < record.value.playerCount)
      players.push({ id: newId('player'), name: `${t('بازیکن', 'Player')} ${players.length + 1}` });
    set(
      {
        name: record.value.name,
        scenarioKey: `${record.value.scenarioId}@${record.value.scenarioVersion}`,
        players,
        counts: { ...record.value.roleCounts },
        mode: d.mode === 'distributor' ? 'distributor' : 'custom',
        presetId: null,
        favoriteId: record.id,
        favoriteRevision: record.revision,
        groupScenarioChosen: true,
      },
      reviewed,
    );
  };
  const savePreset = async (update = false) => {
    if (
      compositionBlocked ||
      inFlight.current ||
      recoveringRef.current ||
      (update && (!favorite || favoriteStale))
    )
      return;
    inFlight.current = true;
    setBusy(true);
    const preset: Preset = {
      id: update ? favorite!.id : newId('preset'),
      name: d.name,
      scenarioId: scenario.id,
      scenarioVersion: scenario.version,
      roleCounts: { ...d.counts },
      playerCount: count,
    };
    const expected = update ? d.favoriteRevision! : null;
    try {
      if (!(await draft.flush()) || !isCurrent()) return;
      if (await app.saveDocument('presets', preset.id, preset, expected)) {
        if (!isCurrent()) return;
        draft.update({ ...d, favoriteId: preset.id, favoriteRevision: (expected ?? 0) + 1 });
        const settled = await draft.flush();
        if (!isCurrent()) return;
        app.notify(
          settled ? 'ترکیب محبوب ذخیره شد.' : 'ترکیب ذخیره شد، اما پیش‌نویس نیاز به بررسی دارد.',
          settled ? 'Favorite composition saved.' : 'The composition was saved, but the draft needs review.',
          settled ? 'good' : 'warn',
        );
      }
    } catch (error) {
      if (isCurrent()) app.report(error);
    } finally {
      inFlight.current = false;
      if (isCurrent()) setBusy(false);
    }
  };
  const replaceFavorite = async (record: StoredDocument<Preset>) => {
    if (inFlight.current || recoveringRef.current || draft.pending || app.saving) return;
    inFlight.current = true;
    setBusy(true);
    try {
      const reloaded = await draft.reload();
      if (!isCurrent() || !reloaded?.ready || reloaded.conflict) return;
      applyFavorite(record, true);
      await draft.flush();
    } finally {
      inFlight.current = false;
      if (isCurrent()) setBusy(false);
    }
  };
  if (!draft.ready)
    return (
      <div className="loading-state" role="status">
        {draft.conflict
          ? t(
              'پیش‌نویس قابل خواندن نیست؛ برای بازیابی به تنظیمات برو.',
              'This draft could not be read. Open settings for recovery.',
            )
          : t('بازیابی پیش‌نویس…', 'Restoring draft…')}
      </div>
    );
  return (
    <div className="setup-page">
      {draft.conflict && (
        <div className="notice notice-warn" role="alert">
          <p>
            {t(
              'پیش‌نویس در تب دیگری تغییر کرده است. متن فعلی را پیش از جایگزینی نگه دار؛ با انتخاب زیر، نسخه ذخیره‌شده دوباره باز می‌شود.',
              'Another tab changed this draft. Preserve your current text before replacing it; the action below opens the stored draft again.',
            )}
          </p>
          <Button
            variant="secondary"
            disabled={busy || recovering || app.saving || draft.pending}
            onClick={() => void draft.reload()}
          >
            {t('جایگزینی پیش‌نویس با نسخه ذخیره‌شده', 'Replace draft with stored version')}
          </Button>
        </div>
      )}
      {requestedMissing && (
        <div className="notice notice-warn" role="alert">
          <p>
            {t(
              'ترکیب انتخاب‌شده در این فضای محلی پیدا نشد.',
              'The selected composition was not found in this workspace.',
            )}
          </p>
          <Button variant="secondary" onClick={() => navigate('/new')}>
            {t('ساخت بازی جداگانه', 'Start a separate game')}
          </Button>
        </div>
      )}
      {requestedGroupMissing && (
        <div className="notice notice-warn" role="alert">
          <p>
            {t(
              'گروه انتخاب‌شده در این فضای محلی پیدا نشد. گروه دیگری انتخاب کن.',
              'The selected group was not found in this workspace. Choose another group.',
            )}
          </p>
          <Button variant="secondary" onClick={() => navigate('/groups')}>
            {t('بازگشت به گروه‌ها', 'Back to groups')}
          </Button>
        </div>
      )}
      {scenarioMissing && (
        <p className="notice notice-warn" role="alert">
          {t(
            'نسخه سناریوی این ترکیب موجود نیست. همان نسخه را وارد کن یا سناریوی دیگری انتخاب کن.',
            'This composition’s scenario version is unavailable. Import that version or select another scenario.',
          )}
        </p>
      )}
      {favoriteStale && (
        <div className="notice notice-warn" role="alert">
          <p>
            {t(
              'ترکیب ذخیره‌شده تغییر کرده یا حذف شده است. ویرایش شما حفظ می‌شود؛ ذخیره روی نسخه قدیمی مجاز نیست.',
              'The stored composition changed or was deleted. Your edits are retained; the old revision cannot be overwritten.',
            )}
          </p>
          {favorite && (
            <Button
              variant="secondary"
              disabled={busy || app.saving || draft.conflict}
              onClick={() => void replaceFavorite(favorite)}
            >
              {t('جایگزینی با نسخه ذخیره‌شده', 'Replace with stored version')}
            </Button>
          )}
        </div>
      )}
      <PageTitle
        title={t('بازی جدید', 'New game')}
        description={t(
          'بازیکنان و نقش‌ها را مشخص کن؛ بعد از ساخت، وارد پنل گرداننده می‌شوی.',
          'Choose the players and roles, then open your moderator dashboard.',
        )}
        actions={
          <>
            {(draft.conflict || draft.pending) && (
              <Badge tone={draft.conflict ? 'danger' : 'warn'}>
                {draft.conflict
                  ? t('پیش‌نویس نیاز به بررسی دارد', 'Review draft changes')
                  : t('در حال ذخیره…', 'Saving…')}
              </Badge>
            )}
            <Button
              icon="plus"
              onClick={() => void create()}
              disabled={creationBlocked || (quick && quickStep !== 'review')}
            >
              {busy
                ? savingScenarioIntent
                  ? t('در حال ذخیره…', 'Saving…')
                  : t('در حال ساخت…', 'Creating…')
                : t('ساخت بازی', 'Create game')}
            </Button>
          </>
        }
      />
      {requestedScenarioPending && (
        <section
          className="notice notice-accent setup-scenario-intent"
          aria-label={t('سناریوی انتخاب‌شده', 'Selected scenario')}
        >
          <h2>
            {requestedScenario
              ? requestedScenario.name[prefs.language]
              : ambiguousScenarioIntent
                ? t('دو مجموعه قواعد با یک نسخه', 'More than one ruleset uses this version')
                : t('نسخه انتخاب‌شده پیدا نشد', 'The selected version was not found')}
          </h2>
          <p>
            {requestedScenario
              ? t(
                  'پیش‌نویس قبلی‌ات حفظ شده است. این سناریو را با همین نام‌ها انتخاب کن یا آماده‌سازی فعلی را ادامه بده. تعداد بازیکنان بدون انتخاب ترکیب تازه تغییر نمی‌کند.',
                  'Your earlier draft is preserved. Use this scenario with the same names, or continue your current setup. Player count changes only when you choose a different preset.',
                )
              : ambiguousScenarioIntent
                ? t(
                    'برای این نسخه، بیش از یک مجموعه قواعد ذخیره شده است. چیزی جایگزین نشده؛ آماده‌سازی فعلی را ادامه بده یا شماره نسخه شخصی را در سناریوساز تغییر بده.',
                    'More than one ruleset uses this version. Nothing was replaced. Continue your current setup, or give the personal version a different version number in Builder.',
                  )
                : t(
                    'این پیوند پیش‌نویس یا بازی قبلی را تغییر نداده است. می‌توانی نسخه را وارد کنی یا آماده‌سازی فعلی را ادامه بدهی.',
                    'This link has not changed your draft or any game. Import the version or continue your current setup.',
                  )}
          </p>
          <div className="actions">
            {requestedScenario && (
              <Button
                disabled={!draft.ready || draft.conflict || busy || recovering || app.saving}
                onClick={() => void finishScenarioIntent(true)}
              >
                {t('استفاده از این سناریو', 'Use this scenario')}
              </Button>
            )}
            <Button
              variant="secondary"
              disabled={busy || recovering || app.saving || draft.conflict}
              onClick={() => void finishScenarioIntent(false)}
            >
              {t('ادامه آماده‌سازی فعلی', 'Continue current setup')}
            </Button>
          </div>
        </section>
      )}
      <section className="setup-journey" aria-label={t('گام‌های آماده‌سازی', 'Setup steps')}>
        <p>
          {t(
            'سناریو را انتخاب کن، نقش‌ها و توانایی‌هایشان را بررسی کن، بعد مشخص کن نقش‌ها چطور به بازیکنان برسند. ساخت بازی، کارت‌ها را آشکار نمی‌کند.',
            'Choose a scenario, review its roles and abilities, then decide how players receive those roles. Creating a game keeps its cards covered.',
          )}
        </p>
        <nav className="setup-journey-options" aria-label={t('رفتن به گام آماده‌سازی', 'Go to setup step')}>
          {setupSteps.map((step, index) => (
            <Button
              key={step}
              variant={quickStep === step ? 'primary' : 'secondary'}
              aria-current={quickStep === step ? 'step' : undefined}
              disabled={busy || recovering || app.saving}
              onClick={() => openStep(step)}
            >
              {n(index + 1)}.{' '}
              {step === 'rules'
                ? t('سناریو', 'Scenario')
                : step === 'roles'
                  ? t('نقش‌ها و توانایی‌ها', 'Roles and abilities')
                  : step === 'players'
                    ? t('بازیکنان', 'Players')
                    : t('تخصیص و ساخت', 'Assign and create')}
            </Button>
          ))}
        </nav>
        {beginner && (
          <p className="help-text">
            {t(
              'توانایی به نقش تعلق دارد. اگر می‌خواهی هر نام نقش مشخصی بگیرد، در گام چهارم انتخاب دستی را بزن.',
              'Abilities belong to roles. To give a named player a specific role, choose manual assignment in step four.',
            )}
          </p>
        )}
      </section>
      {d.groupId && (!quick || quickStep === 'rules') && (
        <section
          className="panel group-scenario-choice"
          aria-label={t('انتخاب سناریو برای گروه', 'Choose a scenario for your group')}
        >
          <div className="section-heading">
            <Icon name="users" size={21} />
            <h2>
              <bdi>{d.groupName || t('گروه شما', 'Your group')}</bdi> · {n(count)} {t('بازیکن', 'players')}
            </h2>
          </div>
          <p>
            {t(
              'نام‌ها آماده‌اند. یک سناریو انتخاب کن، ترکیب هم‌اندازه را بررسی کن و سپس بازی را بساز.',
              'Your names are ready. Choose a scenario, review a matching composition, then create the game.',
            )}
          </p>
          <div
            className="group-scenario-options"
            role="group"
            aria-label={t('سناریوهای قابل انتخاب', 'Available scenarios')}
          >
            {available.map((definition) => {
              const matching = definition.presets.some((preset) => preset.playerCount === count);
              const minimum = definition.roles.reduce((sum, role) => sum + role.minCopies, 0);
              const maximum = definition.roles.some((role) => role.maxCopies === null)
                ? Infinity
                : definition.roles.reduce((sum, role) => sum + role.maxCopies!, 0);
              const outsideRoleLimits = count < minimum || count > maximum;
              return (
                <button
                  type="button"
                  className="group-scenario-button"
                  key={keyOf(definition)}
                  disabled={busy || recovering || app.saving || draft.conflict || outsideRoleLimits}
                  aria-pressed={d.groupScenarioChosen !== false && d.scenarioKey === keyOf(definition)}
                  onClick={() => selectScenario(keyOf(definition))}
                >
                  <strong>{definition.name[prefs.language]}</strong>
                  <span>
                    {count < minimum
                      ? t(
                          `نقش‌ها حداقل ${n(minimum)} بازیکن نیاز دارند`,
                          `Role limits need at least ${minimum} players`,
                        )
                      : count > maximum
                        ? t(
                            `نقش‌ها حداکثر ${n(maximum)} بازیکن می‌پذیرند`,
                            `Role limits allow at most ${maximum} players`,
                          )
                        : matching
                          ? t('ترکیب آماده برای همین تعداد', 'Preset for this group size')
                          : t('انتخاب دستی نقش‌ها', 'Choose roles yourself')}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="help-text">
            {t(
              'گروه فقط نام‌ها را نگه می‌دارد. انتخاب سناریو و ویرایش صندلی‌ها، گروه ذخیره‌شده یا بازی‌های قبلی را تغییر نمی‌دهد.',
              'A group stores names. Choosing a scenario or editing seats here leaves the saved group and existing games unchanged.',
            )}
          </p>
          {d.groupScenarioChosen === false && (
            <p role="status">
              {t('برای ادامه، سناریوی این بازی را انتخاب کن.', 'Choose this game’s scenario to continue.')}
            </p>
          )}
        </section>
      )}
      {legacyId && (
        <SetupDraftRecovery
          draftId={draftId}
          legacyId={legacyId}
          originKey={originKey}
          draft={draft}
          parentBusy={busy || app.saving}
          isParentBusy={() => !isCurrent() || inFlight.current || app.saving}
          onBusyChange={(value) => {
            if (isCurrent()) {
              recoveringRef.current = value;
              setRecovering(value);
            }
          }}
        />
      )}
      <fieldset
        disabled={busy || recovering}
        className={`setup-grid setup-fieldset${quick ? ' setup-quick' : ''}`}
      >
        <section
          className="panel"
          ref={rulesRef}
          tabIndex={-1}
          aria-label={t('۱. سناریو', '1. Scenario')}
          hidden={quick && quickStep !== 'rules'}
        >
          <div className="section-heading">
            <Icon name="cards" size={21} />
            <h2>{t('۱. انتخاب سناریو', '1. Choose a scenario')}</h2>
          </div>
          <Field label={t('نام بازی', 'Game name')}>
            <input
              value={d.name}
              required
              maxLength={160}
              placeholder={t('مثلا مافیای جمعه با دوستان', 'e.g. Friday night with friends')}
              onChange={(e) => set({ name: e.target.value })}
            />
          </Field>
          {app.presets.length > 0 && (
            <Field label={t('شروع از ترکیب ذخیره‌شده', 'Start from a saved composition')}>
              <select
                value={d.favoriteId || ''}
                onChange={(event) => {
                  const saved = app.presets.find((entry) => entry.id === event.target.value);
                  if (saved) applyFavorite(saved);
                  else set({ favoriteId: null, favoriteRevision: null });
                }}
              >
                <option value="">{t('انتخاب ترکیب', 'Choose a composition')}</option>
                {app.presets.map((entry) => (
                  <option
                    key={entry.id}
                    value={entry.id}
                    disabled={!!d.groupId && entry.value.playerCount !== count}
                  >
                    {entry.value.name} · {entry.value.scenarioVersion} · {n(entry.value.playerCount)}
                  </option>
                ))}
              </select>
            </Field>
          )}
          <Field label={t('سناریو', 'Scenario')}>
            <select value={d.scenarioKey} onChange={(e) => selectScenario(e.target.value)}>
              {available.map((s) => (
                <option key={keyOf(s)} value={keyOf(s)}>
                  {s.name[prefs.language]} · {s.version}
                </option>
              ))}
            </select>
          </Field>
          <p className="help-text">
            {scenario.execution === 'manual'
              ? t(
                  'نتیجه‌ها و تصمیم‌های بازی را گرداننده ثبت می‌کند.',
                  'The moderator records decisions and results.',
                )
              : t(
                  'اجرای توانایی‌ها به قواعد و مراحل تعریف‌شده این سناریو بستگی دارد.',
                  'Ability resolution follows this scenario’s defined rules and phases.',
                )}
          </p>
          {scenario.presets.length > 0 && (
            <div className="setup-presets">
              <strong>{t('شروع با ترکیب آماده', 'Start with a preset')}</strong>
              <div
                className="setup-preset-options"
                role="group"
                aria-label={t('ترکیب‌های آماده سناریو', 'Scenario compositions')}
              >
                {scenario.presets.map((preset) => (
                  <button
                    type="button"
                    className="setup-preset-button"
                    key={preset.id}
                    title={preset.name[prefs.language]}
                    aria-label={preset.name[prefs.language]}
                    aria-pressed={d.mode === 'standard' && d.presetId === preset.id}
                    disabled={!!d.groupId && preset.playerCount !== count}
                    onClick={() => applyStandard(preset.id)}
                  >
                    <Icon name="users" size={17} />
                    <strong>{n(preset.playerCount)}</strong>
                    <span>{t('نفر', 'players')}</span>
                    {scenario.presets.filter((entry) => entry.playerCount === preset.playerCount).length >
                      1 && <span className="setup-preset-name">{preset.name[prefs.language]}</span>}
                  </button>
                ))}
              </div>
              {d.groupId && (
                <p className="help-text">
                  {t(
                    'فقط ترکیب‌های هم‌اندازه گروه قابل انتخاب‌اند. برای تعداد دیگر، فهرست بازیکنان را خودت ویرایش کن.',
                    'Only presets matching your roster are available. To use another size, edit the player list deliberately.',
                  )}
                </p>
              )}
              <p className="setup-preset-note help-text">
                {d.mode === 'standard'
                  ? t(
                      'تعداد بازیکنان و نقش‌ها با ترکیب آماده هماهنگ شده است.',
                      'Player and role counts now match this preset.',
                    )
                  : t(
                      'با یک انتخاب، تعداد بازیکنان و کارت‌ها تنظیم می‌شود.',
                      'Choose once to set both player and role counts.',
                    )}
              </p>
              {d.mode === 'standard' && (
                <Button variant="ghost" icon="edit" onClick={() => set({ mode: 'custom', presetId: null })}>
                  {t('ویرایش این ترکیب', 'Customize this composition')}
                </Button>
              )}
            </div>
          )}
          <details className="setup-options">
            <summary>{t('تنظیمات بیشتر', 'More options')}</summary>
            <div className="stack-tight">
              <Field label={t('حالت اجرا', 'Game mode')}>
                <select
                  value={d.mode}
                  onChange={(e) => {
                    const mode = e.target.value as GameMode;
                    if (mode === 'standard') {
                      const preset =
                        scenario.presets.find((entry) => entry.playerCount === count) ||
                        (d.groupId ? undefined : scenario.presets[0]);
                      if (preset) applyStandard(preset.id, scenario, 'standard');
                    } else set({ mode, presetId: null });
                  }}
                >
                  <option value="custom">{t('گردانندگی با ترکیب آزاد', 'Moderate a custom game')}</option>
                  <option value="distributor">{t('تقسیم نقش', 'Role distributor')}</option>
                  {scenario.presets.length > 0 && (
                    <option value="standard">{t('ترکیب آماده سناریو', 'Scenario preset')}</option>
                  )}
                </select>
              </Field>
              <p className="help-text">{scenario.description[prefs.language]}</p>
              <p className="help-text">
                {t(
                  'پیش از شروع، قوانین و ترکیب انتخابی را با بازیکنان هماهنگ کن.',
                  'Agree on the selected rules and composition with your players before starting.',
                )}
              </p>
            </div>
          </details>
        </section>
        <section
          className="panel"
          ref={rolesRef}
          tabIndex={-1}
          aria-label={t('۲. نقش‌ها و توانایی‌ها', '2. Roles and abilities')}
          hidden={quick && quickStep !== 'roles'}
        >
          <div className="section-heading">
            <Icon name="mask" size={21} />
            <h2>{t('۲. نقش‌ها و توانایی‌ها', '2. Roles and abilities')}</h2>
          </div>
          {app.presets.some(
            (p) => p.value.scenarioId === scenario.id && p.value.scenarioVersion === scenario.version,
          ) && (
            <Field label={t('ترکیب محبوب', 'Favorite composition')}>
              <select
                value={d.favoriteId || ''}
                onChange={(e) => {
                  const p = app.presets.find((p) => p.id === e.target.value);
                  if (p) applyFavorite(p);
                }}
              >
                <option value="">{t('انتخاب ترکیب', 'Choose a composition')}</option>
                {app.presets
                  .filter(
                    (p) => p.value.scenarioId === scenario.id && p.value.scenarioVersion === scenario.version,
                  )
                  .map((p) => (
                    <option key={p.id} value={p.id} disabled={!!d.groupId && p.value.playerCount !== count}>
                      {p.value.name} · {n(p.value.playerCount)}
                    </option>
                  ))}
              </select>
            </Field>
          )}
          <RolePicker
            key={keyOf(scenario)}
            scenario={scenario}
            counts={d.counts}
            playerCount={count}
            locked={d.mode === 'standard'}
            onChange={(roleId, value) =>
              set({ counts: { ...d.counts, [roleId]: value }, groupScenarioChosen: true })
            }
          />
          {unrecognizedCounts.length > 0 && (
            <section
              className="notice notice-warn"
              aria-label={t('تعداد نقش‌های ناشناخته', 'Unrecognized role counts')}
            >
              <div>
                <p>
                  {t(
                    'این شناسه‌های نقش در نسخه انتخاب‌شده نیستند.',
                    'These role IDs are not defined in the selected version.',
                  )}{' '}
                  {t('تعداد شناسه', 'Role IDs')}: {n(unrecognizedCounts.length)}. {t('تعداد کارت', 'Cards')}:{' '}
                  {n(unrecognizedTotal)}.
                </p>
                <ul>
                  {unrecognizedCounts.slice(0, 5).map(([id, copies]) => (
                    <li key={id}>
                      <bdi>{id}</bdi>: {n(copies)}
                    </li>
                  ))}
                </ul>
                {unrecognizedCounts.length > 5 && (
                  <p>{t('فقط پنج شناسه اول نمایش داده شده است.', 'Only the first five IDs are shown.')}</p>
                )}
                <p>
                  {t(
                    'حذف زیر فقط تعدادهای ناشناخته را از همین فرم پاک می‌کند. نقش‌های شناخته‌شده، شناسه بازیکنان و نسخه قدیمی حفظ می‌شوند.',
                    'The action below removes only unrecognized counts from this form. Known roles, player IDs and the older record are retained.',
                  )}
                </p>
                <Button
                  variant="secondary"
                  disabled={busy || recovering || app.saving || draft.pending || draft.conflict}
                  onClick={() => {
                    if (
                      inFlight.current ||
                      recoveringRef.current ||
                      app.saving ||
                      draft.pending ||
                      draft.conflict
                    )
                      return;
                    set({
                      counts: Object.fromEntries(
                        Object.entries(d.counts).filter(([id]) => knownRoleIds.has(id)),
                      ),
                    });
                  }}
                >
                  {t('حذف تعداد نقش‌های ناشناخته', 'Remove unrecognized role counts')}
                </Button>
              </div>
            </section>
          )}
          <div className="team-summary">
            {scenario.teams.map((team) => (
              <span key={team.id}>
                <TeamSymbol symbol={team.symbol} /> {team.name[prefs.language]}{' '}
                <strong>
                  {n(
                    scenario.roles
                      .filter((r) => r.teamId === team.id)
                      .reduce((sum, r) => sum + (d.counts[r.id] || 0), 0),
                  )}
                </strong>
              </span>
            ))}
          </div>
          <p className="help-text">
            {t(
              'ترکیب را با قواعد سناریو و تجربه گروه هماهنگ کن.',
              'Choose a composition that fits the scenario and your group.',
            )}
          </p>
          {validation.issues.length > 0 && (
            <div className="validation-list" role="status">
              {validation.issues.map((issue, i) => (
                <div key={i}>
                  <Badge tone={issue.severity === 'error' ? 'danger' : 'warn'}>
                    {issue.severity === 'error'
                      ? t('نیاز به اصلاح', 'Review required')
                      : t('هشدار', 'Warning')}
                  </Badge>
                  <span>
                    {engineMessage(issue.code, prefs.language)}{' '}
                    {issueContext(issue, scenario, undefined, prefs.language)}
                  </span>
                </div>
              ))}
            </div>
          )}

          <p className="help-text">
            {t(
              'اینجا تعداد کارت‌های هر نقش را انتخاب می‌کنی. روش اجرای توانایی‌ها زیر هر نقش است. انتخاب نقش برای یک نام مشخص، در گام چهارم انجام می‌شود.',
              'Choose how many cards of each role to include here. Expand a role to read its abilities. Assign roles to named players in step four.',
            )}
          </p>
          <div className="setup-builder-entry">
            <Button
              variant="secondary"
              icon="edit"
              disabled={
                busy || recovering || app.saving || draft.conflict || (scenarioMissing && !d.builderRequest)
              }
              onClick={() => void openBuilder(!!d.builderRequest)}
            >
              {d.builderRequest
                ? t('ادامه ویرایش توانایی‌ها', 'Resume ability edits')
                : t('ویرایش نقش‌ها و توانایی‌ها', 'Edit roles and abilities')}
            </Button>
            <p className="help-text">
              {t(
                'یک نسخه شخصی از همین قواعد را ویرایش کن و به همین آماده‌سازی برگرد. نام‌ها و تعداد کارت‌ها حفظ می‌شوند؛ تغییرها فقط با ذخیره و انتخاب نسخه اعمال می‌شوند.',
                'Edit a personal version of these rules and return to this setup. Names and card counts stay saved; edits apply only when you save and use the version.',
              )}
            </p>
            {d.builderRequest && (
              <details>
                <summary>
                  {t('شروع از قواعد انتخاب‌شده فعلی', 'Start from the currently selected rules')}
                </summary>
                <p className="help-text">
                  {t(
                    'پیش از شروع نسخه تازه، ویرایش‌های قبلی را که لازم داری در کتابخانه ذخیره کن.',
                    'Save any earlier edits you want to reuse to the library before starting another copy.',
                  )}
                </p>
                <Button
                  variant="ghost"
                  disabled={busy || recovering || app.saving || draft.conflict || scenarioMissing}
                  onClick={() => void openBuilder(false)}
                >
                  {t('شروع نسخه شخصی تازه', 'Start a fresh personal version')}
                </Button>
              </details>
            )}
          </div>
        </section>
        <section
          className="panel"
          ref={playersRef}
          tabIndex={-1}
          aria-label={t('۳. بازیکنان', '3. Players')}
          hidden={quick && quickStep !== 'players'}
        >
          <div className="section-heading">
            <Icon name="users" size={21} />
            <h2>{t('۳. بازیکنان و صندلی‌ها', '3. Players and seats')}</h2>
            <Badge>
              {n(count)} {t('نفر', 'players')}
            </Badge>
          </div>
          <div className="form-grid">
            <Field
              label={t('تعداد بازیکنان', 'Player count')}
              hint={t(
                'تعداد کارت‌ها هم باید با این عدد برابر باشد.',
                'The total number of role cards must match this count.',
              )}
            >
              <input
                type="number"
                min="1"
                max="1000"
                value={count}
                disabled={d.mode === 'standard'}
                onChange={(e) => changeCount(Number(e.target.value))}
              />
            </Field>
            <Field label={t('گروه ذخیره‌شده', 'Saved group')}>
              <select
                value=""
                disabled={app.groups.length === 0}
                onChange={(e) => {
                  const group = app.groups.find((g) => g.id === e.target.value);
                  if (!group || (d.mode === 'standard' && group.value.players.length !== count)) return;
                  set({
                    players: group.value.players.map((p) => ({ ...p })),
                    groupId: group.id,
                    groupName: group.value.name,
                    groupScenarioChosen: d.groupScenarioChosen ?? true,
                  });
                }}
              >
                <option value="">{t('انتخاب گروه', 'Select a group')}</option>
                {app.groups.map((g) => (
                  <option
                    key={g.id}
                    value={g.id}
                    disabled={d.mode === 'standard' && g.value.players.length !== count}
                  >
                    {g.value.name} · {n(g.value.players.length)} {t('نفر', 'players')}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div className="players-editor">
            {d.mode === 'standard' && (
              <p className="help-text">
                {t(
                  'گروه هم‌اندازه را مستقیم انتخاب کن. برای گروهی با تعداد دیگر، ابتدا ویرایش ترکیب را انتخاب کن.',
                  'Choose a group of the same size directly. For a different size, choose Customize this composition first.',
                )}
              </p>
            )}
            {app.groups.length === 0 && (
              <Button variant="ghost" icon="users" onClick={() => navigate('/groups')}>
                {t('ذخیره نام‌های گروه برای بازی‌های بعدی', 'Save a group for future games')}
              </Button>
            )}
            {d.players.map((p, i) => (
              <div className="player-input" key={p.id}>
                <span className="seat-number">{n(i + 1)}</span>
                <input
                  aria-label={`${t('بازیکن صندلی', 'Player at seat')} ${i + 1}`}
                  value={p.name}
                  maxLength={100}
                  dir="auto"
                  placeholder={t(`نام بازیکن صندلی ${n(i + 1)}`, `Name at seat ${n(i + 1)}`)}
                  onChange={(e) =>
                    set({
                      players: d.players.map((x) => (x.id === p.id ? { ...x, name: e.target.value } : x)),
                    })
                  }
                />
                <button
                  type="button"
                  className="icon-button"
                  disabled={i === 0}
                  aria-label={`${t('جابه‌جایی با صندلی قبلی', 'Move to previous seat')}: ${p.name}`}
                  onClick={() => {
                    const players = [...d.players];
                    [players[i - 1], players[i]] = [players[i], players[i - 1]];
                    set({ players });
                  }}
                >
                  {t('بالا', 'Up')}
                </button>
              </div>
            ))}
          </div>
          <small className="muted">
            {t('ترتیب این فهرست، ترتیب صندلی‌هاست.', 'This list follows the seating order.')}
          </small>
        </section>
        <section
          className="panel"
          ref={reviewRef}
          tabIndex={-1}
          aria-label={t('۴. تخصیص و ساخت', '4. Assign and create')}
          hidden={quick && quickStep !== 'review'}
        >
          <h2>{t('۴. تخصیص نقش و ساخت بازی', '4. Assign roles and create')}</h2>
          <p>
            <bdi>{scenario.name[prefs.language]}</bdi> · <bdi>{scenario.version}</bdi> · {n(count)}{' '}
            {t('بازیکن', 'players')} · {n(total)} {t('کارت', 'cards')}
          </p>
          <Field label={t('روش تقسیم نقش', 'Dealing method')}>
            <select
              value={d.method}
              onChange={(event) => {
                const method = event.target.value;
                if (
                  !['random', 'ordered', 'manual'].includes(method) ||
                  (method === 'manual' && (!validation.valid || total !== count))
                )
                  return;
                set({
                  method: method as SetupDraft['method'],
                  ...(method === 'manual' && !d.manualAssignment
                    ? { manualAssignment: createManualAssignmentDraft(d.scenarioKey, d.players, d.counts) }
                    : {}),
                });
              }}
            >
              <option value="random">{t('تصادفی', 'Random')}</option>
              <option value="manual" disabled={!validation.valid || total !== count}>
                {t('خودم نقش هر بازیکن را انتخاب می‌کنم', 'I choose each player’s role')}
              </option>
              <option value="ordered">{t('به ترتیب صندلی‌ها', 'In seat order')}</option>
            </select>
          </Field>
          {total !== count && (
            <p className="notice notice-warn" role="status">
              {t(
                'پیش از تخصیص دستی، تعداد کارت‌ها و بازیکنان را برابر کن.',
                'Match the card total to the player count before manual assignment.',
              )}
            </p>
          )}
          {d.method === 'manual' ? (
            <ManualAssignmentEditor
              scenario={scenario}
              players={d.players}
              counts={d.counts}
              snapshot={d.manualAssignment}
              current={manualCurrent}
              disabled={
                busy || recovering || app.saving || draft.conflict || !validation.valid || total !== count
              }
              complete={!!manualResult?.ok}
              onChange={setManualChoices}
              onRestart={restartManual}
              onFill={fillManual}
              onReview={manualReviewable ? keepManualChoices : undefined}
            />
          ) : d.method === 'random' ? (
            <p className="info-callout">
              {t(
                'نقش هر نام هنگام ساخت بازی تصادفی انتخاب می‌شود و ذخیره می‌ماند. اینجا نقش مخفی کسی از پیش نمایش داده نمی‌شود.',
                'Each player receives a random role when you create the game. That deal stays saved; no player-role mapping is previewed here.',
              )}
            </p>
          ) : (
            <details>
              <summary>
                {t(
                  'بررسی تخصیص به ترتیب صندلی‌ها، ویژه گرداننده',
                  'Review seat-order assignments, moderator only',
                )}
              </summary>
              <ol>
                {deckAllocation.map((entry) => {
                  const role = scenario.roles.find((candidate) => candidate.id === entry.roleId);
                  return (
                    <li key={entry.playerId}>
                      <bdi>{d.players.find((player) => player.id === entry.playerId)?.name}</bdi>:{' '}
                      {role
                        ? roleControlText(
                            role.name[prefs.language] || role.name.fa || role.name.en || role.id,
                            roleOrigin(scenario, role.id),
                            role.id,
                            prefs.language,
                          )
                        : entry.roleId}
                    </li>
                  );
                })}
              </ol>
            </details>
          )}
          <p className="help-text">
            {t(
              'توانایی‌های نقش با همان کارت به بازیکن می‌رسند. برای تغییر توانایی‌ها، در گام ۲ «ویرایش نقش‌ها و توانایی‌ها» را بزن، سپس در سناریوساز «ذخیره و استفاده در آماده‌سازی» را انتخاب کن و تخصیص‌ها را دوباره بررسی کن.',
              'A player receives the abilities of their role card. To change abilities, choose Edit roles and abilities in step 2, then Save and use in setup in Builder and review the assignments again.',
            )}
          </p>
          <div className="stack-tight">
            <Button
              icon="cards"
              onClick={() => void create()}
              disabled={creationBlocked || (quick && quickStep !== 'review')}
            >
              {busy
                ? savingScenarioIntent
                  ? t('در حال ذخیره…', 'Saving…')
                  : t('در حال ساخت…', 'Creating…')
                : t('ساخت بازی و ورود', 'Create and open game')}
            </Button>
            <Button
              variant="ghost"
              icon="star"
              onClick={() => void savePreset()}
              disabled={compositionBlocked}
            >
              {d.favoriteId
                ? t('ذخیره به عنوان ترکیب جدید', 'Save as a new composition')
                : t('ذخیره ترکیب محبوب', 'Save favorite composition')}
            </Button>
            {d.favoriteId && (
              <Button
                variant="secondary"
                icon="edit"
                disabled={compositionBlocked || favoriteStale}
                onClick={() => void savePreset(true)}
              >
                {t('ذخیره تغییرات همین ترکیب', 'Update this composition')}
              </Button>
            )}
          </div>
          <small className="muted">
            {t(
              'در صفحه بعد، کارت‌ها را نشان بده و بازی را شروع کن. پیش از نمایش، امکان جابه‌جایی نقش‌ها هست.',
              'Next, reveal the cards and start the game. You can swap roles before revealing them.',
            )}
          </small>
        </section>
      </fieldset>
      {quick && (
        <div className="actions setup-step-actions">
          {quickStep !== 'rules' && (
            <Button
              variant="secondary"
              onClick={() => openStep(setupSteps[Math.max(0, setupSteps.indexOf(quickStep) - 1)])}
            >
              {t('گام قبلی', 'Previous step')}
            </Button>
          )}
          {quickStep !== 'review' && (
            <Button
              onClick={() =>
                openStep(setupSteps[Math.min(setupSteps.length - 1, setupSteps.indexOf(quickStep) + 1)])
              }
            >
              {t('گام بعدی', 'Next step')}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
