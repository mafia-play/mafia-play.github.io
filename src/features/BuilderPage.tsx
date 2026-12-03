import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../app/AppProvider';
import { downloadBlob, newId } from '../app/utilities';
import { useDraft } from '../app/useDraft';
import { validScenarioDraft } from './catalog/drafts';
import { manualScenario } from '../data/manual-scenario';
import { findProjectScenario, projectBuilderId, projectScenarios } from './catalog/builtins';
import { validateScenario } from '../domain/validation';
import type {
  AbilityDefinition,
  EngineIssue,
  LocalizedText,
  PhaseDefinition,
  RoleDefinition,
  ScenarioDefinition,
  WinRule,
} from '../domain/types';
import { Button, Badge, Field, Modal, PageTitle } from '../ui/components';
import { usePrefs } from '../ui/preferences';
import { RoleArtPicker } from '../ui/RoleArtPicker';
import { VotingPolicyEditor } from './catalog/VotingPolicyEditor';
import { PhaseActorOrderEditor } from './catalog/PhaseActorOrderEditor';
import { WinPlayerSelectorEditor } from './catalog/WinPlayerSelectorEditor';
import { ItemRegistryEditor } from './catalog/ItemRegistryEditor';
import { AbilityOwnershipEditor } from './catalog/AbilityOwnershipEditor';
import { CompositionEditor } from './catalog/CompositionEditor';
import { ScenarioGuideEditor } from './catalog/ScenarioGuideEditor';
import { canonicalJson } from '../storage/json';
import { sameJson } from '../domain/safety';
import { SetupBuilderLoader, type SetupBuilderTarget } from './setup/SetupBuilderLoader';
import {
  commitSetupBuilderVersion,
  readSetupBuilderReview,
  SetupBuilderError,
  type SetupBuilderReview,
} from './setup/setupBuilderTransfer';
import { setupBuilderDraftId, setupOriginRouteKey, setupPath } from './setup/setupBuilderRoutes';
import { roleOrigin } from '../domain/composition';
import { roleControlText, roleOriginCaption } from '../ui/role-origin';
import {
  AbilityEditor,
  Choices,
  LocalizedFields,
  OrderEditor,
  PredicateEditor,
  PublicLabelEditor,
} from './catalog/BuilderControls';
import {
  CatalogImportError,
  PACKAGE_MAX_BYTES,
  PACKAGE_MAX_SCENARIOS,
  classifyImport,
  exportScenarioPackage,
  nextVersion,
  parseScenarioPackage,
  scenarioDiff,
  scenarioKey,
  structuralNotes,
  phaseSupport,
} from './catalog/packages';
import './catalog/catalog.css';

function draftOf(source?: ScenarioDefinition, projectCopy = false, copyId?: string): ScenarioDefinition {
  const template: ScenarioDefinition = JSON.parse(JSON.stringify(source ?? manualScenario));
  const id = source && !projectCopy ? source.id : copyId || newId('scenario');
  return {
    ...template,
    id,
    familyId: source?.familyId ?? id,
    version: source && !projectCopy ? nextVersion(source.version) : '1.0.0',
    name:
      projectCopy && source
        ? { fa: `${source.name.fa} (نسخه من)`, en: `${source.name.en} (My copy)` }
        : (source?.name ?? { fa: 'سناریوی شخصی من', en: 'My custom scenario' }),
    execution: template.execution,
    provenance: { ...template.provenance, kind: 'user', declaredRulesStatus: 'custom' },
  };
}
const splitLines = (text: string) =>
  text
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
function issueText(issue: EngineIssue, t: (fa: string, en: string) => string): string {
  const messages: Record<string, [string, string]> = {
    SCHEMA_INVALID: [
      'ساختار یک فیلد معتبر نیست؛ نوع، مقدار و حدود آن را بررسی کنید.',
      'A field does not match the schema. Check its type, value and bounds.',
    ],
    UNKNOWN_REFERENCE: [
      'ارجاع به تیم، نقش یا مرحله‌ای است که وجود ندارد.',
      'A referenced team, role or phase does not exist.',
    ],
    DUPLICATE_ID: ['شناسه تکراری است.', 'An identifier is duplicated.'],
    ROLE_COPY_RANGE: ['حداقل تعداد از حداکثر بیشتر است.', 'The minimum copy count exceeds the maximum.'],
    ROLE_COPY_LIMIT: ['ترکیب، محدودیت تعداد یک نقش را نقض می‌کند.', 'A preset violates a role copy limit.'],
    ROLE_DEPENDENCY: ['یک نقش لازم در ترکیب وجود ندارد.', 'A required role is missing from a preset.'],
    ROLE_CONFLICT: ['دو نقش ناسازگار در ترکیب حضور دارند.', 'Conflicting roles are present in a preset.'],
    CONTRADICTORY_ROLE_REQUIREMENTS: [
      'وابستگی‌ها و ناسازگاری‌های نقش متناقض‌اند.',
      'Role requirements contradict exclusions.',
    ],
    TARGET_RANGE: [
      'بازه تعداد هدف با سیاست انتخاب سازگار نیست.',
      'The target count range conflicts with its policy.',
    ],
    PRESET_COUNT: [
      'جمع کارت‌ها با تعداد بازیکنان یکسان نیست.',
      'The preset card total does not match its player count.',
    ],
    UNSUPPORTED_CAPABILITY: [
      'قابلیت درخواست‌شده خودکار پشتیبانی نمی‌شود؛ داوری لازم است.',
      'A requested capability lacks automation; a ruling is required.',
    ],
    UNRESOLVED_RULES: ['قواعد حل‌نشده ثبت شده‌اند.', 'Unresolved rules are recorded.'],
    INVALID_TIMESTAMP: ['تاریخ منبع معتبر نیست.', 'A source timestamp is invalid.'],
    INCOMPLETE_AUTOMATION_CONTRACT: [
      'همه مراحل قابل محاسبه نیستند؛ وضعیت هر مرحله را جدا بررسی کنید.',
      'Not every phase can be calculated. Review phase support individually.',
    ],
    VOTE_STAGE_POLICY: [
      'ردیف اول رای باید نامزدهای صریح داشته باشد؛ اثر حذف فقط در ردیف پایانی مجاز است.',
      'The first voting stage needs explicit candidates. Elimination is allowed only in the final stage.',
    ],
    MECHANIC_CAPABILITY_REQUIRED: [
      'قابلیت لازم برای یکی از قواعد اعلام نشده است؛ آن قاعده را در ویرایشگر تنظیم کنید.',
      'A rule is missing its required capability. Edit that rule to declare it.',
    ],
    ACTOR_ORDER_REQUIRES_SEQUENTIAL: [
      'ترتیب بازیکنان فقط در مرحله ترتیبی بدون رای‌گیری اجرا می‌شود.',
      'Actor order requires a sequential phase without voting.',
    ],
    PRESET_SIZE_MISMATCH: [
      'جمع کارت‌ها با تعداد بازیکنان برابر نیست.',
      'The preset card total differs from the player count.',
    ],
  };
  return t(...(messages[issue.code] ?? ['این فیلد نیازمند بررسی است.', 'This field needs review.']));
}

function packageIssueText(error: unknown, t: (fa: string, en: string) => string): string {
  const code = error instanceof Error ? error.message : '';
  const messages: Record<string, [string, string]> = {
    FILE_TOO_LARGE: ['حجم فایل بیش از حد مجاز است.', 'The file exceeds the size limit.'],
    JSON_LIMIT_EXCEEDED: [
      'ساختار فایل بیش از حد بزرگ یا پیچیده است.',
      'The file structure is too large or deeply nested.',
    ],
    UNSUPPORTED_PACKAGE: [
      'نسخه یا قالب این بسته پشتیبانی نمی‌شود.',
      'This package version or format is not supported.',
    ],
    INVALID_PACKAGE: ['بسته باید شامل فهرست سناریوها باشد.', 'The package must contain a list of scenarios.'],
    PACKAGE_COUNT: [
      'هر بسته باید بین ۱ تا ۲۵ سناریو داشته باشد.',
      'Each package must contain between 1 and 25 scenarios.',
    ],
    DUPLICATE_PACKAGE_VERSION: [
      'یک نسخه سناریو در فایل تکرار شده است.',
      'The file contains a duplicate scenario version.',
    ],
    UNSAFE_KEY: ['فایل دارای بخش‌های غیرمجاز است.', 'The file contains unsupported data fields.'],
    INVALID_SCENARIO: ['ساختار یکی از سناریوها معتبر نیست.', 'One of the scenario definitions is invalid.'],
  };
  return t(
    ...(messages[code] ?? [
      'فایل قابل خواندن نیست؛ قالب و محتوای آن را بررسی کن.',
      'The file could not be read. Check its format and contents.',
    ]),
  );
}

export function BuilderPage(props: {
  scenarioId?: string;
  setupTarget?: SetupBuilderTarget;
  navigate: (path: string) => void;
}) {
  const { session } = useApp();
  if (props.setupTarget) {
    const target = props.setupTarget;
    return (
      <SetupBuilderLoader
        key={`${session?.workspaceId ?? 'guest'}:${setupOriginRouteKey(target.origin)}:${target.requestId}`}
        target={target}
        navigate={props.navigate}
      >
        {(review) => (
          <BuilderEditor
            key={`${session?.workspaceId ?? 'guest'}:${setupOriginRouteKey(target.origin)}:${target.requestId}`}
            setup={{ target, review }}
            navigate={props.navigate}
          />
        )}
      </SetupBuilderLoader>
    );
  }
  return <BuilderEditor key={`${session?.workspaceId ?? 'guest'}:${props.scenarioId ?? 'new'}`} {...props} />;
}
function BuilderEditor({
  scenarioId,
  navigate,
  setup,
}: {
  scenarioId?: string;
  navigate: (path: string) => void;
  setup?: { target: SetupBuilderTarget; review: SetupBuilderReview };
}) {
  const { scenarios, saveDocument, store, session, saving, notify, report } = useApp();
  const { t, prefs, n } = usePrefs();
  const [setupReview, setSetupReview] = useState(setup?.review);
  const [returnBusy, setReturnBusy] = useState(false);
  const returnInFlight = useRef(false);
  const [returnIssue, setReturnIssue] = useState(false);
  const rolesSection = useRef<HTMLDetailsElement>(null);
  const setupRequest = setupReview?.value.builderRequest;
  const personalSource =
    scenarioId && !scenarioId.startsWith('project:')
      ? scenarios.find((s) => s.id === scenarioId || s.value.id === scenarioId)
      : undefined;
  const projectSource = !personalSource ? findProjectScenario(scenarioId) : undefined;
  const source = setupRequest
    ? { id: 'setup-pinned-source', value: setupRequest.sourceScenario }
    : (personalSource ??
      (projectSource ? { id: projectBuilderId(projectSource), value: projectSource } : undefined));
  const builderDraftKey = setup
    ? setupBuilderDraftId(setup.target.origin, setup.target.requestId)
    : `draft.builder.${scenarioId ?? 'new'}`;
  const storedDraft = useDraft<ScenarioDefinition>(
    builderDraftKey,
    () =>
      setupRequest
        ? draftOf(
            setupRequest.sourceScenario,
            setupRequest.sourceScenario.provenance.kind !== 'user',
            setupRequest.copyScenarioId,
          )
        : draftOf(source?.value, !!projectSource),
    validScenarioDraft,
  );
  const persisted = {
    ...storedDraft,
    update: (next: ScenarioDefinition) => !returnInFlight.current && storedDraft.update(next),
  };
  const draft = persisted.value;
  const [dirty, setDirty] = useState(false);
  const [compositionOpen, setCompositionOpen] = useState(false);
  const [compositionStored, setCompositionStored] = useState(false);
  const [compositionStarting, setCompositionStarting] = useState(false);
  const compositionStartingRef = useRef(false);
  const currentBuilder = useRef({ draft, persisted, store, session, scenarios, setupReview });
  currentBuilder.current = { draft, persisted, store, session, scenarios, setupReview };
  const compositionTarget = useRef<{
    store: NonNullable<typeof store>;
    session: NonNullable<typeof session>;
    fingerprint: string;
    revision: number;
  } | null>(null);
  const composerAvailable = useMemo(
    () => [manualScenario, ...projectScenarios, ...scenarios.map((entry) => entry.value)],
    [scenarios],
  );
  const builderAlive = useRef(true);
  useEffect(() => {
    builderAlive.current = true;
    return () => {
      builderAlive.current = false;
    };
  }, []);
  const [stage, setStage] = useState<ScenarioDefinition[] | null>(null),
    [stageSaved, setStageSaved] = useState<string[]>([]),
    [stageError, setStageError] = useState(''),
    [reading, setReading] = useState(false);
  const [checkOpen, setCheckOpen] = useState(false),
    [compareId, setCompareId] = useState(''),
    [showDiff, setShowDiff] = useState(false);
  const label = (x: LocalizedText) => x[prefs.language] || x.fa || x.en;
  const openComposition = async () => {
    if (
      !store ||
      !session ||
      persisted.conflict ||
      !persisted.ready ||
      compositionStartingRef.current ||
      returnInFlight.current
    )
      return;
    compositionStartingRef.current = true;
    setCompositionStarting(true);
    const captured = { store, session, fingerprint: canonicalJson(draft) };
    const isCurrent = () =>
      builderAlive.current &&
      currentBuilder.current.store === captured.store &&
      currentBuilder.current.session === captured.session &&
      canonicalJson(currentBuilder.current.draft) === captured.fingerprint &&
      !currentBuilder.current.persisted.conflict;
    try {
      // Persist the baseline first so the final replacement has an exact CAS revision.
      if (!persisted.update(draft) || !(await persisted.flush()) || !isCurrent()) return;
      const record = await store.read<ScenarioDefinition>(session, 'settings', builderDraftKey);
      if (!isCurrent() || !record || canonicalJson(record.value) !== captured.fingerprint) return;
      compositionTarget.current = { ...captured, revision: record.revision };
      setCompositionOpen(true);
    } catch (error) {
      if (
        builderAlive.current &&
        currentBuilder.current.store === captured.store &&
        currentBuilder.current.session === captured.session
      )
        report(error);
    } finally {
      compositionStartingRef.current = false;
      if (builderAlive.current) setCompositionStarting(false);
    }
  };
  const useComposition = async (generated: ScenarioDefinition): Promise<boolean> => {
    const target = compositionTarget.current;
    if (!target) return false;
    const isCurrent = () =>
      builderAlive.current &&
      currentBuilder.current.store === target.store &&
      currentBuilder.current.session === target.session &&
      canonicalJson(currentBuilder.current.draft) === target.fingerprint &&
      !currentBuilder.current.persisted.conflict;
    if (!isCurrent() || !(await currentBuilder.current.persisted.flush()) || !isCurrent()) {
      if (builderAlive.current)
        notify(
          'پیش‌نویس سازنده تغییر کرده است. ورودی ترکیب حفظ شد؛ صفحه تازه را بررسی کنید.',
          'The Builder draft changed. Composition inputs were retained; review the latest draft.',
          'warn',
        );
      return false;
    }
    if (
      !validateScenario(generated).valid ||
      currentBuilder.current.scenarios.some((entry) => entry.id === scenarioKey(generated))
    ) {
      notify(
        'این نسخه قابل استفاده نیست یا قبلا ذخیره شده است. شماره نسخه خروجی را تغییر دهید.',
        'The generated version is invalid or already saved. Change its output version number.',
        'warn',
      );
      return false;
    }
    let replacementStored = false;
    try {
      await target.store.put(target.session, 'settings', builderDraftKey, generated, {
        expectedRevision: target.revision,
      });
      replacementStored = true;
      if (!isCurrent()) return false;
      setCompositionStored(true);
      const recovered = await currentBuilder.current.persisted.reload();
      if (
        !builderAlive.current ||
        currentBuilder.current.store !== target.store ||
        currentBuilder.current.session !== target.session
      )
        return false;
      if (
        !recovered ||
        !recovered.ready ||
        recovered.conflict ||
        canonicalJson(recovered.value) !== canonicalJson(generated)
      ) {
        notify(
          'پیش‌نویس ساخته‌شده ذخیره شد، اما نمایش آن بازیابی نشد. سازنده را دوباره باز کنید؛ ورودی ترکیب حفظ شده است.',
          'The generated draft was saved, but this view could not reload it. Reopen Builder; composition inputs were retained.',
          'warn',
        );
        return false;
      }
      setCompositionStored(false);
      setCompositionOpen(false);
      setDirty(true);
      notify(
        'پیش‌نویس شخصی ساخته شد. برای افزودن به کتابخانه، نسخه جدید را ذخیره کنید.',
        'The custom draft is ready. Save the new version to add it to the library.',
      );
      return true;
    } catch (error) {
      if (
        builderAlive.current &&
        currentBuilder.current.store === target.store &&
        currentBuilder.current.session === target.session
      ) {
        report(error);
        if (replacementStored)
          notify(
            'پیش‌نویس ساخته‌شده ذخیره شد، اما نمایش آن بازیابی نشد. سازنده را دوباره باز کنید؛ ورودی ترکیب حفظ شده است.',
            'The generated draft was saved, but this view could not reload it. Reopen Builder; composition inputs were retained.',
            'warn',
          );
      }
      return false;
    }
  };
  useEffect(() => {
    setCompareId(source?.id ?? '');
  }, [scenarioId]);
  useEffect(() => {
    if (!dirty || (session && !persisted.conflict)) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty, session, persisted.conflict]);
  const patch = (value: Partial<ScenarioDefinition>) => {
    persisted.update({ ...draft, ...value });
    setDirty(true);
  };
  const rolePatch = (id: string, value: Partial<RoleDefinition>) => {
    const previous = draft.roles.find((role) => role.id === id);
    if (
      value.abilities?.some((ability) =>
        ability.phaseIds.some(
          (phaseId) =>
            draft.phases.some((phase) => phase.id === phaseId && phase.voting) &&
            !previous?.abilities.find((entry) => entry.id === ability.id)?.phaseIds.includes(phaseId),
        ),
      )
    ) {
      notify(
        'توانایی به مرحله جدا نیاز دارد. رای‌گیری آن مرحله را خاموش کنید یا مرحله دیگری برای توانایی انتخاب کنید.',
        'Abilities need a separate phase. Disable voting there or choose another phase for this ability.',
        'warn',
      );
      return;
    }
    const roles = draft.roles.map((r) => (r.id === id ? { ...r, ...value } : r));
    const effects = roles.flatMap((role) => role.abilities.flatMap((ability) => ability.effects));
    const declared = value.abilities
      ? [
          ...(effects.some((effect) => effect.kind === 'protect') ? ['phase-protection.v1'] : []),
          ...(effects.some((effect) => effect.kind === 'block') ? ['phase-block.v1'] : []),
          ...(effects.some((effect) => effect.kind === 'redirect') ? ['phase-redirect.v1'] : []),
          ...(effects.some((effect) => effect.kind === 'defer') ? ['phase-deferred.v1'] : []),
        ]
      : [];
    patch({ roles, requiredCapabilities: [...new Set([...draft.requiredCapabilities, ...declared])] });
  };
  const phasePatch = (id: string, value: Partial<PhaseDefinition>) => {
    const phase = draft.phases.find((entry) => entry.id === id);
    const addsOrderEntry = (next: readonly string[] | undefined, previous: readonly string[]) => {
      const remaining = new Map<string, number>();
      for (const abilityId of previous) remaining.set(abilityId, (remaining.get(abilityId) ?? 0) + 1);
      return (
        next?.some((abilityId) => {
          const count = remaining.get(abilityId) ?? 0;
          remaining.set(abilityId, count - 1);
          return count === 0;
        }) ?? false
      );
    };
    if (
      phase?.voting &&
      ((value.resolution !== undefined && value.resolution !== 'manual') ||
        addsOrderEntry(value.collectionOrder, phase.collectionOrder) ||
        addsOrderEntry(value.effectOrder, phase.effectOrder))
    ) {
      notify(
        'رای‌گیری به مرحله جدا بدون ترتیب اکشن نیاز دارد. برای تغییر روش حل، ابتدا رای‌گیری را خاموش کنید.',
        'Voting needs a separate phase without action orders. Disable voting before changing resolution.',
        'warn',
      );
      return;
    }
    patch({ phases: draft.phases.map((p) => (p.id === id ? { ...p, ...value } : p)) });
  };
  const result = useMemo(() => validateScenario(draft), [draft]);
  const notes = useMemo(() => structuralNotes(draft), [draft]);
  const exists = scenarios.some((s) => s.id === scenarioKey(draft));
  const titlePresent = !!(draft.name.fa.trim() || draft.name.en.trim());
  const comparison =
    setupRequest && compareId === 'setup-pinned-source'
      ? setupRequest.sourceScenario
      : (scenarios.find((s) => s.id === compareId)?.value ?? findProjectScenario(compareId));
  const diff = comparison ? scenarioDiff(comparison, draft) : [];
  const roleLabel = (role: RoleDefinition) => {
    const origin = roleOrigin(draft, role.id);
    return roleControlText(label(role.name), origin, role.id, prefs.language);
  };
  const roleOptions = draft.roles.map((r) => ({ id: r.id, label: roleLabel(r) }));
  const abilityOptions = draft.roles.flatMap((r) =>
    r.abilities.map((a) => ({ id: a.id, label: `${roleLabel(r)} · ${label(a.name)}` })),
  );
  const preparedValue = {
    ...draft,
    provenance: { ...draft.provenance, kind: 'user' as const, declaredRulesStatus: 'custom' as const },
  };
  const matchingSaved = scenarios.some(
    (entry) => entry.id === scenarioKey(preparedValue) && sameJson(entry.value, preparedValue),
  );
  const sourceChanged = !!setupReview && setupReview.value.scenarioKey !== setupRequest?.sourceScenarioKey;
  const setupLocation = () => {
    const path = setupPath(setup!.target.origin);
    return `${path}${path.includes('?') ? '&' : '?'}step=roles`;
  };
  const beginReturnAction = () => {
    if (
      returnInFlight.current ||
      saving ||
      !store ||
      !session ||
      !persisted.ready ||
      persisted.conflict ||
      compositionStartingRef.current ||
      compositionOpen
    )
      return null;
    returnInFlight.current = true;
    setReturnBusy(true);
    const fingerprint = canonicalJson(draft);
    const reviewed = setupReview;
    return () =>
      builderAlive.current &&
      currentBuilder.current.store === store &&
      currentBuilder.current.session === session &&
      currentBuilder.current.setupReview === reviewed &&
      canonicalJson(currentBuilder.current.draft) === fingerprint &&
      !currentBuilder.current.persisted.conflict;
  };
  const endReturnAction = () => {
    returnInFlight.current = false;
    if (
      builderAlive.current &&
      currentBuilder.current.store === store &&
      currentBuilder.current.session === session
    )
      setReturnBusy(false);
  };
  const leaveBuilder = async (path: string) => {
    if (!setup && (!store || !session)) {
      navigate(path);
      return;
    }
    const isCurrent = beginReturnAction();
    if (!isCurrent) return;
    try {
      if ((await persisted.flush()) && isCurrent()) navigate(path);
    } finally {
      endReturnAction();
    }
  };
  const reviewLatestSetup = async () => {
    if (!setup) return;
    const isCurrent = beginReturnAction();
    if (!isCurrent) return;
    try {
      if (!(await persisted.flush()) || !isCurrent()) return;
      const latest = await readSetupBuilderReview(
        store!,
        session!,
        setup.target.origin,
        setup.target.requestId,
      );
      if (!isCurrent()) return;
      setSetupReview(latest);
      setReturnIssue(false);
    } catch (error) {
      if (isCurrent()) report(error);
    } finally {
      endReturnAction();
    }
  };
  const save = async (useInSetup = false) => {
    if (!result.valid || !titlePresent || (exists && (!useInSetup || !matchingSaved))) {
      setCheckOpen(true);
      return;
    }
    if (setupRequest && scenarioKey(preparedValue) === setupRequest.sourceScenarioKey) {
      notify(
        'برای تغییر قواعد، شناسه یا نسخه تازه انتخاب کن.',
        'Choose a new ID or version for edited rules.',
        'warn',
      );
      return;
    }
    if (useInSetup && (!setup || !setupReview || sourceChanged)) return;
    const isCurrent = beginReturnAction();
    if (!isCurrent) return;
    let versionSaved = false;
    try {
      if (!(await persisted.flush()) || !isCurrent()) return;
      const value = structuredClone(preparedValue);
      const existing = await store!.read<ScenarioDefinition>(session!, 'scenarios', scenarioKey(value));
      if (!isCurrent()) return;
      if (existing && !sameJson(existing.value, value)) {
        notify(
          'این شماره نسخه محتوای دیگری دارد. شماره تازه انتخاب کن.',
          'This version has different saved content. Choose another version number.',
          'warn',
        );
        return;
      }
      if (!existing && !(await saveDocument('scenarios', scenarioKey(value), value, null))) return;
      versionSaved = true;
      if (!isCurrent()) return;
      setDirty(false);
      if (useInSetup) {
        await commitSetupBuilderVersion(
          store!,
          session!,
          setup!.target.origin,
          setup!.target.requestId,
          setupReview!,
          value,
          isCurrent,
        );
        if (!isCurrent()) return;
        notify(
          'قواعد ویرایش‌شده انتخاب شد. ترکیب و تخصیص نقش‌ها را مرور کن.',
          'Edited rules selected. Review the deck and role assignments.',
        );
        navigate(setupLocation());
      } else {
        notify(
          'نسخه جدید ذخیره شد. نسخه‌های قبلی و بازی‌های موجود حفظ شدند.',
          'New version saved. Earlier versions and existing games were preserved.',
        );
      }
    } catch (error) {
      if (!isCurrent()) return;
      if (versionSaved && useInSetup) {
        setReturnIssue(true);
        notify(
          'نسخه ذخیره شد، اما آماده‌سازی تغییر نکرد. اطلاعات تازه را مرور کن و دوباره انتخاب کن.',
          'The version was saved, but setup was not changed. Review the latest setup before using it.',
          'warn',
        );
      }
      if (!(error instanceof SetupBuilderError)) report(error);
    } finally {
      endReturnAction();
    }
  };
  const exportValues = (values: readonly ScenarioDefinition[]) => {
    try {
      const text = exportScenarioPackage(values);
      downloadBlob(
        new Blob([text], { type: 'application/json' }),
        values.length === 1 ? `${values[0].id}-${values[0].version}.mafia.json` : 'scenarios.mafia.json',
      );
    } catch (error) {
      setStageError(
        t(
          'خروجی ساخته نشد. ساختار سناریو و محدودیت اندازه بسته را بررسی کن.',
          'The export could not be created. Check the scenario structure and package size limits.',
        ),
      );
      notify(
        'خروجی ساخته نشد. ساختار و محدودیت اندازه بسته را بررسی کنید.',
        'Export failed. Check the structure and package size bounds.',
        'warn',
      );
    }
  };
  const readFile = async (file: File | undefined) => {
    if (!file) return;
    setStageError('');
    setReading(true);
    try {
      if (file.size > PACKAGE_MAX_BYTES) throw new CatalogImportError('FILE_TOO_LARGE');
      const parsed = parseScenarioPackage(await file.text());
      setStage(parsed);
      setStageSaved([]);
    } catch (error) {
      setStageError(
        `${t('فایل پذیرفته نشد؛ هیچ داده‌ای وارد نشده است.', 'File rejected; no data was imported.')} ${packageIssueText(error, t)}`,
      );
      if (error instanceof CatalogImportError && error.issues.length)
        setStageError(
          `${t('فایل پذیرفته نشد.', 'File rejected.')} ${error.issues.map((i) => issueText(i, t)).join(' · ')}`,
        );
    } finally {
      setReading(false);
    }
  };
  const importOne = async (s: ScenarioDefinition) => {
    if (
      classifyImport(
        s,
        scenarios.map((d) => d.value),
      ) !== 'new'
    )
      return;
    if (await saveDocument('scenarios', scenarioKey(s), s, null)) {
      setStageSaved((old) => [...old, scenarioKey(s)]);
      notify(
        'این نسخه به کتابخانه شخصی اضافه شد؛ اعتبار منبع یا آزمون خودکار تایید نشده است.',
        'This version was added to your library. Source authority and automation remain unverified.',
      );
    }
  };
  const addRole = () =>
    patch({
      roles: [
        ...draft.roles,
        {
          id: newId('role'),
          name: { fa: 'نقش تازه', en: 'New role' },
          description: { fa: '', en: '' },
          teamId: draft.teams[0].id,
          iconId: 'mask',
          minCopies: 0,
          maxCopies: null,
          requiresRoleIds: [],
          excludesRoleIds: [],
          abilities: [],
          ruleRefs: [],
        },
      ],
    });
  const addAbility = (r: RoleDefinition) => {
    const phase = draft.phases.find((entry) => !entry.voting);
    if (!phase) {
      notify(
        'ابتدا یک مرحله جدا بدون رای‌گیری برای توانایی اضافه کنید.',
        'Add a separate phase without voting before adding an ability.',
        'warn',
      );
      return;
    }
    const a: AbilityDefinition = {
      id: newId('ability'),
      name: { fa: 'توانایی تازه', en: 'New ability' },
      description: { fa: '', en: '' },
      phaseIds: [phase.id],
      targets: {
        min: 1,
        max: 1,
        unique: true,
        self: 'forbidden',
        statuses: ['alive'],
        teams: null,
        repeat: 'allowed',
        recheck: 'both',
        ruleRefs: [],
      },
      maxUses: null,
      consumeOn: 'manual',
      effects: [
        {
          kind: 'manual',
          instruction: {
            fa: 'گرداننده نتیجه و دلیل را ثبت کند.',
            en: 'The moderator records the outcome and reason.',
          },
        },
      ],
      ruleRefs: [],
    };
    rolePatch(r.id, { abilities: [...r.abilities, a] });
  };
  const removeRole = (r: RoleDefinition) => {
    if (
      draft.phases.some(
        (p) =>
          p.wakeOrder.includes(r.id) ||
          [...p.collectionOrder, ...p.effectOrder].some((id) => r.abilities.some((a) => a.id === id)),
      ) ||
      draft.roles.some(
        (other) => other.requiresRoleIds.includes(r.id) || other.excludesRoleIds.includes(r.id),
      ) ||
      draft.presets.some((p) => p.roles.some((x) => x.roleId === r.id)) ||
      draft.winRules.some((rule) => rule.winnerPlayers?.roleIds?.includes(r.id))
    ) {
      notify(
        'ابتدا ارجاع‌های این نقش را از ترتیب‌ها، وابستگی‌ها، ترکیب‌ها و شرط‌های برد بردارید.',
        'Remove this role from orders, dependencies, presets and win rules first.',
        'warn',
      );
      return;
    }
    patch({ roles: draft.roles.filter((x) => x.id !== r.id) });
  };
  const removeAbility = (r: RoleDefinition, a: AbilityDefinition) => {
    if (draft.phases.some((p) => p.collectionOrder.includes(a.id) || p.effectOrder.includes(a.id))) {
      notify(
        'ابتدا این توانایی را از ترتیب‌های مرحله بردارید.',
        'Remove this ability from phase orders first.',
        'warn',
      );
      return;
    }
    rolePatch(r.id, { abilities: r.abilities.filter((x) => x.id !== a.id) });
  };
  const noteLabels: Record<string, [string, string]> = {
    UNREACHABLE_PHASE: ['مرحله از آغاز قابل دسترسی نیست', 'Phase is unreachable from the start'],
    TERMINAL_PHASE: [
      'مرحله مسیر بعدی ندارد؛ پایان عمدی را بررسی کنید',
      'Phase has no next step; verify the intended ending',
    ],
    ORDER_OUTSIDE_PHASE: [
      'توانایی ترتیب، برای این مرحله فعال نیست',
      'An ordered ability is not enabled in this phase',
    ],
    MANUAL_ENDING: [
      'شرط برد داده‌محور ندارید؛ پایان دستی ثبت می‌شود',
      'No win predicate; the ending is recorded manually',
    ],
    SEQUENTIAL_DEFINITION_SUPPORTED: [
      'تعریف مرحله با محاسبه ترتیبی سازگار است؛ هنگام اجرا تصمیم‌ها و وضعیت دوباره بررسی می‌شوند',
      'The phase definition admits sequential calculation; runtime decisions and eligibility still need checks',
    ],
    PHASE_REQUIRES_RULING: ['تعریف این مرحله به داوری نیاز دارد', 'This phase definition requires a ruling'],
    EMPTY_TITLE: ['نام سناریو را وارد کنید', 'Enter a scenario title'],
  };
  if (session && !persisted.ready)
    return (
      <p role="status">
        {persisted.conflict
          ? compositionStored
            ? t(
                'پیش‌نویس ساخته‌شده ذخیره شد، اما نمایش آن بازیابی نشد. سازنده را دوباره باز کنید؛ ورودی ترکیب حفظ شده است.',
                'The generated draft was saved, but this view could not reload it. Reopen Builder; composition inputs were retained.',
              )
            : t(
                'پیش‌نویس قابل بازیابی نیست. داده قبلی بازنویسی نشد.',
                'The draft could not be recovered. Stored data was not overwritten.',
              )
          : t('در حال بازیابی پیش‌نویس…', 'Restoring the draft…')}
      </p>
    );
  return (
    <div className="catalog-page builder-page">
      <PageTitle
        eyebrow={t('طراحی بازی', 'Game design')}
        title={
          setup
            ? t('ویرایش نقش‌ها برای همین بازی', 'Edit roles for this game')
            : projectSource
              ? t('کپی شخصی از قواعد همراه برنامه', 'Personal copy of built-in rules')
              : source
                ? t('ساخت نسخه تازه', 'Create a new version')
                : t('سناریوساز', 'Scenario builder')
        }
        description={t(
          'تیم‌ها، نقش‌ها و مسیر بازی را با داده بسازید. هر ذخیره یک نسخه مستقل است.',
          'Build teams, roles and a game flow with data. Each save creates an independent version.',
        )}
        actions={
          <>
            <Button
              variant="secondary"
              icon="plus"
              disabled={!session || !store || persisted.conflict || compositionStarting || returnBusy}
              onClick={() => void openComposition()}
            >
              {t('ترکیب نقش از چند سناریو', 'Compose roles from scenarios')}
            </Button>
            {setup && (
              <Button
                variant="secondary"
                disabled={returnBusy || saving}
                onClick={() => void leaveBuilder(setupLocation())}
              >
                {t('بازگشت به آماده‌سازی', 'Back to setup')}
              </Button>
            )}
            <Button
              variant="secondary"
              icon="book"
              disabled={returnBusy || saving}
              onClick={() => void leaveBuilder('/scenarios')}
            >
              {t('کتابخانه', 'Library')}
            </Button>
          </>
        }
      />
      {setup && setupReview && (
        <section
          className="panel setup-builder-context"
          aria-label={t('آماده‌سازی مقصد', 'Return to this setup')}
        >
          <h2>
            <bdi>{setupReview.value.name}</bdi> · {n(setupReview.value.players.length)}{' '}
            {t('بازیکن', 'players')}
          </h2>
          <p>
            {t(
              'نقش‌ها و توانایی‌ها را در این نسخه شخصی ویرایش کن. «ذخیره و استفاده در آماده‌سازی» تو را با همان نام‌ها، صندلی‌ها و تعداد کارت‌ها به ترکیب شخصی برمی‌گرداند. تخصیص قبلی برای بررسی نگه داشته می‌شود.',
              'Edit roles and abilities in this personal version. Save and use in setup returns with the same names, seats and card counts in a custom composition. Earlier role choices stay available for review.',
            )}
          </p>
          <p className="help-text">
            {t(
              'در سناریوی دستی، متن نقش و راهنما روش اجرای توانایی را توضیح می‌دهد. تغییر این متن، اکشن خودکار ایجاد نمی‌کند؛ اکشن محاسباتی به تعریف توانایی و مراحل سازگار نیاز دارد.',
              'In a manual scenario, the role text and guide explain its powers. Changing that text does not create an automatic action; calculated actions need an ability definition and compatible phases.',
            )}
          </p>
          <div className="actions">
            <Button
              variant="secondary"
              disabled={returnBusy}
              onClick={() => {
                rolesSection.current?.focus({ preventScroll: true });
                rolesSection.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
              }}
            >
              {t('رفتن به نقش‌ها و توانایی‌ها', 'Go to roles and abilities')}
            </Button>
            <Button variant="ghost" disabled={returnBusy || saving} onClick={() => void reviewLatestSetup()}>
              {t('مرور تازه‌ترین آماده‌سازی', 'Review latest setup')}
            </Button>
          </div>
          {(sourceChanged || returnIssue) && (
            <p className="notice notice-warn" role="status">
              {sourceChanged
                ? t(
                    'قواعد انتخابی آماده‌سازی عوض شده است. این ویرایش را می‌توان در کتابخانه ذخیره کرد؛ برای استفاده در بازی، به آماده‌سازی برگرد و از قواعد فعلی نسخه تازه بساز.',
                    'This setup now uses different rules. You can save these edits to the library. Return to setup and start a copy of its current rules to use further edits.',
                  )
                : t(
                    'نسخه در کتابخانه ذخیره است و آماده‌سازی جایگزین نشد. تازه‌ترین نام‌ها و ترکیب را مرور کن، سپس نسخه ذخیره‌شده را دوباره انتخاب کن.',
                    'The version is saved in the library and setup was not replaced. Review the latest names and deck, then use the saved version again.',
                  )}
            </p>
          )}
        </section>
      )}
      <fieldset
        className="builder-edit-fields"
        disabled={returnBusy}
        aria-label={t('ویرایش قواعد سناریو', 'Edit scenario rules')}
      >
        {compositionStored && (
          <p role="status">
            {t(
              'پیش‌نویس ساخته‌شده در حافظه محلی ذخیره شد. پیش از ذخیره نسخه سناریو، نمایش تازه آن را بازیابی کنید.',
              'The generated draft is stored locally. Reload its saved view before saving a scenario version.',
            )}
          </p>
        )}
        {compositionOpen && (
          <CompositionEditor
            draftKey={builderDraftKey}
            available={composerAvailable}
            onUse={useComposition}
            onClose={() => setCompositionOpen(false)}
          />
        )}
        {draft.composition && (
          <details className="catalog-notice">
            <summary>{t('منابع نسخه ترکیبی شخصی', 'Custom composition origins')}</summary>
            <p>
              {t(
                'این فهرست، ریشه اولیه تعریف‌ها را ثبت می‌کند؛ تغییرهای بعدی شما ممکن است با منبع متفاوت باشند. اثر انگشت، اعتبار ناشر یا آزمون قواعد نیست.',
                'This records the definitions’ initial origins. Your later edits can differ from the source. Fingerprints do not certify publisher authority or rule tests.',
              )}
            </p>
            <ul>
              {draft.composition.sources.map((origin) => (
                <li key={origin.sha256}>
                  {label(origin.name)} ·{' '}
                  <bdi>
                    {origin.scenarioId} · {origin.version} · {origin.sha256}
                  </bdi>
                </li>
              ))}
            </ul>
            <ul>
              {draft.composition.derivations
                .filter((origin) => origin.kind === 'role')
                .map((origin) => (
                  <li key={`${origin.sourceHash}:${origin.sourceId}`}>
                    <bdi>{origin.outputId}</bdi> ←{' '}
                    <bdi>
                      {origin.sourceId} ·{' '}
                      {draft.composition!.sources.find((pin) => pin.sha256 === origin.sourceHash)?.scenarioId}{' '}
                      · {draft.composition!.sources.find((pin) => pin.sha256 === origin.sourceHash)?.version}
                    </bdi>
                  </li>
                ))}
            </ul>
          </details>
        )}
        <div className="catalog-notice">
          {t(
            'سناریوی شخصی خودت را بساز. توانایی‌های پشتیبانی‌شده در مراحل ترتیبی و رای‌گیری نسخه‌دار هنگام بستن رای در اجرای کمکی محاسبه می‌شوند. مراحل دستی دیگر، اثرهای هم‌زمان و قواعد نامشخص به تصمیم گرداننده نیاز دارند.',
            'Create your own scenario. Supported abilities use sequential phases. Versioned voting calculates ballots at closing in assisted execution. Other manual phases, simultaneous effects and unresolved rules need a moderator decision.',
          )}
        </div>
        {projectSource && (
          <p className="catalog-notice">
            {t(
              'این پیش‌نویس شناسه شخصی تازه دارد. مرجع تألیفی برنامه تغییر نمی‌کند و شواهد آزمون مرجع به تغییرات شما منتقل نمی‌شوند.',
              'This draft has a new personal ID. The bundled authored reference is preserved, and its test evidence does not transfer to your edits.',
            )}
          </p>
        )}
        {!setup && !scenarioId && projectScenarios.length > 0 && (
          <div className="actions catalog-spaced">
            {projectScenarios.map((s) => (
              <Button
                key={s.id}
                variant="secondary"
                icon="book"
                onClick={() => navigate(`/builder/${encodeURIComponent(projectBuilderId(s))}`)}
              >
                {t('شروع از قواعد همراه برنامه: ', 'Start from built-in rules: ')}
                {label(s.name)}
              </Button>
            ))}
          </div>
        )}
        {!session && (
          <p role="status">
            {t(
              'برای ذخیره یا افزودن بسته، یک فضای محلی باز کنید. پیش‌نویس فقط در این صفحه است.',
              'Open a local workspace to save or import. This draft exists only on this page.',
            )}
          </p>
        )}
        {scenarioId && !source && (
          <p role="alert">
            {t(
              'نسخه در این فضای محلی پیدا نشد؛ یک پیش‌نویس تازه نمایش داده می‌شود.',
              'The version was not found in this workspace; a fresh draft is shown.',
            )}
          </p>
        )}
        <details className="builder-section" open>
          <summary>{t('۱ · هویت و نسخه', '1 · Identity and version')}</summary>
          <div>
            <LocalizedFields
              label={['نام سناریو', 'Scenario name']}
              placeholder={{ fa: 'مثلا: شب‌های باشگاه', en: 'e.g. Club nights' }}
              value={draft.name}
              onChange={(name) => patch({ name })}
            />
            <LocalizedFields
              label={['توضیحات و قواعد عمومی', 'Description and general rules']}
              placeholder={{
                fa: 'هدف بازی، ترتیب مراحل و قوانین مورد توافق را بنویس…',
                en: 'Describe the goal, phases and agreed rules…',
              }}
              value={draft.description}
              long
              onChange={(description) => patch({ description })}
            />
            <div className="builder-grid">
              <Field
                label={t('شماره نسخه جدید', 'New version')}
                hint={t('نسخه موجود بازنویسی نمی‌شود.', 'An existing version is never overwritten.')}
              >
                <input
                  dir="ltr"
                  value={draft.version}
                  maxLength={80}
                  onChange={(e) => patch({ version: e.target.value })}
                />
              </Field>
              <Field label={t('روش مدیریت این تعریف', 'How this definition is managed')}>
                <select
                  value={draft.execution}
                  onChange={(e) => patch({ execution: e.target.value as ScenarioDefinition['execution'] })}
                >
                  <option value="manual">
                    {t('همه نتایج با داوری دستی', 'All outcomes use manual rulings')}
                  </option>
                  <option value="assisted">
                    {t('محاسبه مرحله‌های سازگار؛ بقیه دستی', 'Calculate compatible phases; rule on the rest')}
                  </option>
                  {draft.execution === 'automatic' && (
                    <option value="automatic">
                      {t(
                        'درخواست محاسبه کامل؛ نیازمند بررسی مراحل',
                        'Full calculation requested; inspect phase support',
                      )}
                    </option>
                  )}
                </select>
              </Field>
              <Field label={t('مرحله آغاز', 'Initial phase')}>
                <select
                  value={draft.initialPhaseId}
                  onChange={(e) => patch({ initialPhaseId: e.target.value })}
                >
                  {draft.phases.map((p) => (
                    <option key={p.id} value={p.id}>
                      {label(p.name)}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <p className="catalog-meta">
              {t('شناسه پایدار', 'Stable ID')}: <bdi>{draft.id}</bdi>
            </p>
            {exists && (
              <p role={setupReview && matchingSaved ? 'status' : 'alert'}>
                {setupReview && matchingSaved
                  ? t(
                      'این نسخه با همین ویرایش‌ها ذخیره شده است. برای بازگشت، «استفاده از نسخه ذخیره‌شده در آماده‌سازی» را بزنید.',
                      'This version is already saved with these edits. Choose Use saved version in setup to return.',
                    )
                  : t(
                      'این شناسه و نسخه از قبل موجود است. شماره نسخه تازه‌ای انتخاب کنید.',
                      'This ID and version already exist. Choose a new version number.',
                    )}
              </p>
            )}
          </div>
        </details>
        <details className="builder-section">
          <summary>{t('راهنمای همین نسخه', 'This edition’s guide')}</summary>
          <div>
            <ScenarioGuideEditor
              guide={draft.guide}
              sources={draft.provenance.sources}
              onChange={(guide) => {
                const { guide: previousGuide, ...withoutGuide } = draft;
                persisted.update(guide ? { ...withoutGuide, guide } : withoutGuide);
                setDirty(true);
              }}
            />
          </div>
        </details>
        <details className="builder-section">
          <summary>
            {t('۲ · تیم‌ها', '2 · Teams')} · {n(draft.teams.length)}
          </summary>
          <div>
            {draft.teams.map((team) => (
              <div className="builder-item" key={team.id}>
                <LocalizedFields
                  label={['نام تیم', 'Team name']}
                  value={team.name}
                  onChange={(name) =>
                    patch({ teams: draft.teams.map((x) => (x.id === team.id ? { ...x, name } : x)) })
                  }
                />
                <Field label={t('نشان تیم', 'Team symbol')}>
                  <select
                    value={team.symbol}
                    onChange={(e) =>
                      patch({
                        teams: draft.teams.map((x) =>
                          x.id === team.id ? { ...x, symbol: e.target.value } : x,
                        ),
                      })
                    }
                  >
                    {[
                      ['shield', 'سپر', 'Shield'],
                      ['mask', 'نقاب', 'Mask'],
                      ['star', 'ستاره', 'Star'],
                      ['moon', 'ماه', 'Moon'],
                      ['sun', 'خورشید', 'Sun'],
                      ['target', 'هدف', 'Target'],
                    ].map(([id, fa, en]) => (
                      <option key={id} value={id}>
                        {t(fa, en)}
                      </option>
                    ))}
                    {!['shield', 'mask', 'star', 'moon', 'sun', 'target'].includes(team.symbol) && (
                      <option value={team.symbol}>{t('نشان فعلی', 'Current symbol')}</option>
                    )}
                  </select>
                </Field>
                <p className="catalog-meta">
                  <bdi>{team.id}</bdi>
                </p>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={draft.teams.length <= 1}
                  onClick={() => {
                    if (
                      draft.roles.some((r) => r.teamId === team.id) ||
                      draft.winRules.length ||
                      draft.roles.some((r) =>
                        r.abilities.some(
                          (a) =>
                            a.targets.teams?.includes(team.id) ||
                            a.effects.some((e) => e.kind === 'change-team' && e.teamId === team.id),
                        ),
                      )
                    ) {
                      notify(
                        'ابتدا ارجاع‌های تیم و شرط‌های برد وابسته را ویرایش کنید.',
                        'Update references and dependent win rules first.',
                        'warn',
                      );
                      return;
                    }
                    patch({ teams: draft.teams.filter((x) => x.id !== team.id) });
                  }}
                >
                  {t('حذف تیم', 'Remove team')}
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="secondary"
              icon="plus"
              onClick={() =>
                patch({
                  teams: [
                    ...draft.teams,
                    { id: newId('team'), name: { fa: 'تیم تازه', en: 'New team' }, symbol: 'star' },
                  ],
                })
              }
            >
              {t('افزودن تیم', 'Add team')}
            </Button>
          </div>
        </details>
        <ItemRegistryEditor
          value={draft}
          onChange={(value) => {
            persisted.update(value);
            setDirty(true);
          }}
        />
        <AbilityOwnershipEditor
          value={draft}
          onChange={(value) => {
            persisted.update(value);
            setDirty(true);
          }}
        />
        <details className="builder-section" open ref={rolesSection} tabIndex={-1}>
          <summary>
            {t('۳ · نقش‌ها و توانایی‌ها', '3 · Roles and abilities')} · {n(draft.roles.length)}
          </summary>
          <div>
            {draft.roles.map((r) => (
              <details className="builder-item" key={r.id}>
                <summary>
                  {label(r.name)} ·{' '}
                  {label(
                    draft.teams.find((team) => team.id === r.teamId)?.name ?? { fa: r.teamId, en: r.teamId },
                  )}
                  {roleOriginCaption(roleOrigin(draft, r.id), prefs.language)}
                </summary>
                <LocalizedFields
                  label={['نام نقش', 'Role name']}
                  placeholder={{ fa: 'یک نام کوتاه و مشخص برای نقش', en: 'A short, distinct role name' }}
                  value={r.name}
                  onChange={(name) => rolePatch(r.id, { name })}
                />
                <LocalizedFields
                  label={['شرح نقش', 'Role description']}
                  long
                  value={r.description}
                  onChange={(description) => rolePatch(r.id, { description })}
                />
                <div className="builder-grid">
                  <Field label={t('تیم', 'Team')}>
                    <select value={r.teamId} onChange={(e) => rolePatch(r.id, { teamId: e.target.value })}>
                      {draft.teams.map((team) => (
                        <option value={team.id} key={team.id}>
                          {label(team.name)}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label={t('حداقل تعداد کارت', 'Minimum copies')}>
                    <input
                      type="number"
                      min={0}
                      value={r.minCopies}
                      onChange={(e) => rolePatch(r.id, { minCopies: Number(e.target.value) })}
                    />
                  </Field>
                  <Field label={t('حداکثر کارت؛ خالی یعنی بدون سقف', 'Maximum copies; empty means no cap')}>
                    <input
                      type="number"
                      min={0}
                      value={r.maxCopies ?? ''}
                      onChange={(e) =>
                        rolePatch(r.id, { maxCopies: e.target.value === '' ? null : Number(e.target.value) })
                      }
                    />
                  </Field>
                  <RoleArtPicker
                    name={r.name}
                    value={r.iconId}
                    team={r.teamId}
                    versionKey={`${scenarioKey(draft)}:${r.id}`}
                    onChange={(iconId) => rolePatch(r.id, { iconId })}
                  />
                </div>
                <Choices
                  label={t('منابع این نقش', 'Sources for this role')}
                  options={draft.provenance.sources.map((source) => ({
                    id: source.id,
                    label: source.title || source.id,
                  }))}
                  value={r.ruleRefs}
                  onChange={(ruleRefs) => rolePatch(r.id, { ruleRefs })}
                />
                <Choices
                  label={t('نقش‌های لازم همراه این نقش', 'Required companion roles')}
                  options={roleOptions.filter((o) => o.id !== r.id)}
                  value={r.requiresRoleIds}
                  onChange={(requiresRoleIds) => rolePatch(r.id, { requiresRoleIds })}
                />
                <Choices
                  label={t('نقش‌های ناسازگار', 'Excluded roles')}
                  options={roleOptions.filter((o) => o.id !== r.id)}
                  value={r.excludesRoleIds}
                  onChange={(excludesRoleIds) => rolePatch(r.id, { excludesRoleIds })}
                />
                {r.abilities.map((a) => (
                  <details className="builder-item" key={a.id}>
                    <summary>{label(a.name)}</summary>
                    <AbilityEditor
                      value={a}
                      scenario={draft}
                      onChange={(next) =>
                        rolePatch(r.id, {
                          abilities: r.abilities.map((old) => (old.id === a.id ? next : old)),
                        })
                      }
                    />
                    <Button type="button" variant="ghost" onClick={() => removeAbility(r, a)}>
                      {t('حذف توانایی', 'Remove ability')}
                    </Button>
                  </details>
                ))}
                <div className="actions">
                  <Button type="button" variant="secondary" icon="plus" onClick={() => addAbility(r)}>
                    {t('افزودن توانایی', 'Add ability')}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={draft.roles.length <= 1}
                    onClick={() => removeRole(r)}
                  >
                    {t('حذف نقش', 'Remove role')}
                  </Button>
                </div>
              </details>
            ))}
            <Button type="button" icon="plus" variant="secondary" onClick={addRole}>
              {t('افزودن نقش', 'Add role')}
            </Button>
          </div>
        </details>
        <details className="builder-section">
          <summary>
            {t('۴ · ترکیب‌های ذخیره‌شده', '4 · Composition presets')} · {n(draft.presets.length)}
          </summary>
          <div>
            {draft.presets.map((p) => (
              <div className="builder-item" key={p.id}>
                <LocalizedFields
                  label={['نام ترکیب', 'Preset name']}
                  placeholder={{ fa: 'مثلا: ترکیب ده‌نفره', en: 'e.g. Ten-player deck' }}
                  value={p.name}
                  onChange={(name) =>
                    patch({ presets: draft.presets.map((x) => (x.id === p.id ? { ...x, name } : x)) })
                  }
                />
                <div className="builder-grid">
                  {draft.roles.map((r) => (
                    <Field key={r.id} label={roleLabel(r)}>
                      <input
                        type="number"
                        min={0}
                        max={10000}
                        value={p.roles.find((x) => x.roleId === r.id)?.count ?? 0}
                        onChange={(e) => {
                          const count = Number(e.target.value);
                          const roles = [
                            ...p.roles.filter((x) => x.roleId !== r.id),
                            ...(count > 0 ? [{ roleId: r.id, count }] : []),
                          ];
                          patch({
                            presets: draft.presets.map((x) =>
                              x.id === p.id
                                ? { ...x, roles, playerCount: roles.reduce((sum, r) => sum + r.count, 0) }
                                : x,
                            ),
                          });
                        }}
                      />
                    </Field>
                  ))}
                </div>
                <p>
                  {t('مجموع بازیکنان', 'Total players')}: {n(p.playerCount)}
                </p>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => patch({ presets: draft.presets.filter((x) => x.id !== p.id) })}
                >
                  {t('حذف ترکیب', 'Remove preset')}
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="secondary"
              icon="plus"
              onClick={() =>
                patch({
                  presets: [
                    ...draft.presets,
                    {
                      id: newId('preset'),
                      name: { fa: 'ترکیب تازه', en: 'New preset' },
                      playerCount: 0,
                      roles: [],
                    },
                  ],
                })
              }
            >
              {t('افزودن ترکیب', 'Add preset')}
            </Button>
          </div>
        </details>
        <details className="builder-section">
          <summary>
            {t('۵ · مراحل، بیداری و انتقال', '5 · Phases, wake order and transitions')} ·{' '}
            {n(draft.phases.length)}
          </summary>
          <div>
            <p>
              {t(
                'ترتیب بیداری، جمع‌آوری تصمیم و اثرها مستقل‌اند. از یکی، دیگری استنتاج نمی‌شود.',
                'Wake order, decision collection and effect order are independent. One is not inferred from another.',
              )}
            </p>
            {draft.phases.map((p) => (
              <details className="builder-item" key={p.id}>
                <summary>{label(p.name)}</summary>
                <LocalizedFields
                  label={['نام خصوصی مرحله برای گرداننده', 'Private phase name for the moderator']}
                  value={p.name}
                  onChange={(name) => phasePatch(p.id, { name })}
                />
                <PublicLabelEditor
                  value={p}
                  onChange={(next) =>
                    patch({ phases: draft.phases.map((old) => (old.id === p.id ? next : old)) })
                  }
                />
                <Badge
                  tone={
                    (p.voting && !p.actorOrder) || phaseSupport(draft, p).status === 'sequential-candidate'
                      ? 'accent'
                      : 'warn'
                  }
                >
                  {p.voting && !p.actorOrder
                    ? t('قواعد رای‌گیری نسخه‌دار', 'Versioned voting policy')
                    : phaseSupport(draft, p).status === 'sequential-candidate'
                      ? t('تعریف سازگار با محاسبه ترتیبی', 'Definition supports sequential calculation')
                      : t('نیازمند داوری در این تعریف', 'Ruling required by this definition')}
                </Badge>
                <div className="builder-grid">
                  <Field label={t('نوع مرحله', 'Phase type')}>
                    <select
                      value={p.kind}
                      onChange={(e) => phasePatch(p.id, { kind: e.target.value as PhaseDefinition['kind'] })}
                    >
                      {(['intro', 'day', 'night', 'vote', 'custom'] as const).map((kind, i) => (
                        <option value={kind} key={kind}>
                          {t(
                            ['معارفه', 'روز', 'شب', 'رأی', 'اختصاصی'][i],
                            ['Introduction', 'Day', 'Night', 'Vote', 'Custom'][i],
                          )}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label={t('روش حل اثرهای این مرحله', 'Resolution method for this phase')}>
                    <select
                      value={p.resolution}
                      disabled={!!p.voting && p.resolution === 'manual'}
                      onChange={(e) =>
                        phasePatch(p.id, { resolution: e.target.value as PhaseDefinition['resolution'] })
                      }
                    >
                      <option value="manual">
                        {p.voting
                          ? t('باز کردن و بستن رای', 'Ballot opening and closing')
                          : t('داوری دستی', 'Manual ruling')}
                      </option>
                      <option value="sequential">
                        {t(
                          'ترتیبی؛ محاسبه با کنترل سازگاری',
                          'Sequential; calculate with compatibility checks',
                        )}
                      </option>
                      <option value="simultaneous">
                        {t('همزمان؛ نیازمند داوری', 'Simultaneous; requires ruling')}
                      </option>
                    </select>
                  </Field>
                </div>
                <label className="builder-check">
                  <input
                    type="checkbox"
                    checked={p.requiresAnnouncement}
                    onChange={(e) => phasePatch(p.id, { requiresAnnouncement: e.target.checked })}
                  />
                  {t('اعلان عمومی پیش از انتقال لازم است', 'Require public announcement before transition')}
                </label>
                <OrderEditor
                  label={t('بیداری نقش‌ها', 'Role wake order')}
                  options={roleOptions}
                  value={p.wakeOrder}
                  onChange={(wakeOrder) => phasePatch(p.id, { wakeOrder })}
                />
                <OrderEditor
                  label={t('جمع‌آوری توانایی‌ها', 'Ability collection order')}
                  options={abilityOptions}
                  value={p.collectionOrder}
                  onChange={(collectionOrder) => phasePatch(p.id, { collectionOrder })}
                />
                <OrderEditor
                  label={t('اثر توانایی‌ها', 'Ability effect order')}
                  options={abilityOptions}
                  value={p.effectOrder}
                  onChange={(effectOrder) => phasePatch(p.id, { effectOrder })}
                />
                <PhaseActorOrderEditor scenario={draft} phaseId={p.id} onChange={(next) => patch(next)} />
                <VotingPolicyEditor scenario={draft} phaseId={p.id} onChange={(next) => patch(next)} />
                <h4>{t('مسیرهای بعدی', 'Next paths')}</h4>
                {p.transitions.map((edge, i) => (
                  <div className="builder-item" key={i}>
                    <Field label={t('مقصد', 'Destination')}>
                      <select
                        value={edge.to}
                        onChange={(e) =>
                          phasePatch(p.id, {
                            transitions: p.transitions.map((old, k) =>
                              i === k ? { ...old, to: e.target.value } : old,
                            ),
                          })
                        }
                      >
                        {draft.phases.map((next) => (
                          <option value={next.id} key={next.id}>
                            {label(next.name)}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <PredicateEditor
                      value={edge.when}
                      teams={draft.teams}
                      onChange={(when) =>
                        phasePatch(p.id, {
                          transitions: p.transitions.map((old, k) => (i === k ? { ...old, when } : old)),
                        })
                      }
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() =>
                        phasePatch(p.id, { transitions: p.transitions.filter((_, k) => i !== k) })
                      }
                    >
                      {t('حذف مسیر', 'Remove path')}
                    </Button>
                  </div>
                ))}
                <div className="actions">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() =>
                      phasePatch(p.id, {
                        transitions: [
                          ...p.transitions,
                          { to: draft.phases[0].id, when: { op: 'literal', value: false }, ruleRefs: [] },
                        ],
                      })
                    }
                  >
                    {t('افزودن مسیر', 'Add path')}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={draft.phases.length <= 1}
                    onClick={() => {
                      if (
                        draft.initialPhaseId === p.id ||
                        draft.phases.some((x) => x.transitions.some((edge) => edge.to === p.id)) ||
                        draft.roles.some((r) => r.abilities.some((a) => a.phaseIds.includes(p.id)))
                      ) {
                        notify(
                          'ابتدا مرحله آغاز و ارجاع‌های این مرحله را تغییر دهید.',
                          'Change the initial phase and references to this phase first.',
                          'warn',
                        );
                        return;
                      }
                      const phases = draft.phases.filter((x) => x.id !== p.id);
                      patch({
                        phases,
                        requiredCapabilities: draft.requiredCapabilities.filter(
                          (capability) =>
                            (capability !== 'phase-voting.v1' || phases.some((phase) => phase.voting)) &&
                            (capability !== 'phase-actor-order.v1' ||
                              phases.some((phase) => phase.actorOrder)),
                        ),
                      });
                    }}
                  >
                    {t('حذف مرحله', 'Remove phase')}
                  </Button>
                </div>
              </details>
            ))}
            <Button
              type="button"
              variant="secondary"
              icon="plus"
              onClick={() =>
                patch({
                  phases: [
                    ...draft.phases,
                    {
                      id: newId('phase'),
                      name: { fa: 'مرحله تازه', en: 'New phase' },
                      kind: 'custom',
                      wakeOrder: [],
                      collectionOrder: [],
                      effectOrder: [],
                      resolution: 'manual',
                      transitions: [],
                      requiresAnnouncement: true,
                    },
                  ],
                })
              }
            >
              {t('افزودن مرحله', 'Add phase')}
            </Button>
          </div>
        </details>
        <details className="builder-section">
          <summary>{t('۶ · شرط‌های برد', '6 · Win conditions')}</summary>
          <div>
            <p>
              {t(
                'بدون شرط، گرداننده پایان را با دلیل ثبت می‌کند. درستی شرط‌ها و تقدم بردهای همزمان با بررسی ساختار ثابت نمی‌شود.',
                'Without predicates, the moderator records the ending and reason. Structural checks do not verify win semantics or simultaneous priorities.',
              )}
            </p>
            {draft.winRules.map((rule) => (
              <div className="builder-item" key={rule.id}>
                <PredicateEditor
                  teams={draft.teams}
                  value={rule.when}
                  onChange={(when) =>
                    patch({ winRules: draft.winRules.map((x) => (x.id === rule.id ? { ...x, when } : x)) })
                  }
                />
                <Choices
                  label={t('تیم‌های برنده این شرط', 'Winning teams for this condition')}
                  options={draft.teams.map((team) => ({ id: team.id, label: label(team.name) }))}
                  value={rule.winnerTeamIds}
                  onChange={(winnerTeamIds) =>
                    patch({
                      winRules: draft.winRules.map((x) => (x.id === rule.id ? { ...x, winnerTeamIds } : x)),
                    })
                  }
                />
                <WinPlayerSelectorEditor scenario={draft} ruleId={rule.id} onChange={(next) => patch(next)} />
                <div className="builder-grid">
                  <Field label={t('زمان بررسی برد', 'Win checkpoint')}>
                    <select
                      value={rule.checkpoint}
                      onChange={(e) =>
                        patch({
                          winRules: draft.winRules.map((x) =>
                            x.id === rule.id
                              ? { ...x, checkpoint: e.target.value as WinRule['checkpoint'] }
                              : x,
                          ),
                          ...(e.target.value !== 'manual' &&
                          !draft.requiredCapabilities.includes('win-checkpoints.v1')
                            ? { requiredCapabilities: [...draft.requiredCapabilities, 'win-checkpoints.v1'] }
                            : {}),
                        })
                      }
                    >
                      <option value="manual">{t('درخواست گرداننده', 'Moderator request')}</option>
                      <option value="after-phase">{t('پس از مرحله', 'After phase')}</option>
                      <option value="after-elimination">{t('پس از حذف', 'After elimination')}</option>
                    </select>
                  </Field>
                  <Field label={t('اولویت عددی', 'Numeric priority')}>
                    <input
                      type="number"
                      value={rule.priority}
                      onChange={(e) =>
                        patch({
                          winRules: draft.winRules.map((x) =>
                            x.id === rule.id ? { ...x, priority: Number(e.target.value) } : x,
                          ),
                        })
                      }
                    />
                  </Field>
                </div>
                {rule.checkpoint !== 'manual' && (
                  <p className="field-hint">
                    {t(
                      'پس از ثبت پایان مرحله یا حذف، پنل پایان بازی امکان بررسی این قاعده را می‌دهد. نتیجه فقط با تایید گرداننده ثبت می‌شود.',
                      'After a recorded phase completion or elimination, the finish dialog offers this rule for review. The moderator must confirm the result.',
                    )}
                    {!draft.requiredCapabilities.includes('win-checkpoints.v1') && (
                      <Button
                        variant="secondary"
                        onClick={() =>
                          patch({
                            requiredCapabilities: [...draft.requiredCapabilities, 'win-checkpoints.v1'],
                          })
                        }
                      >
                        {t('فعال‌سازی ثبت زمان بررسی برد', 'Enable victory checkpoints')}
                      </Button>
                    )}
                  </p>
                )}
                <label className="builder-check">
                  <input
                    type="checkbox"
                    checked={rule.allowShared}
                    onChange={(e) =>
                      patch({
                        winRules: draft.winRules.map((x) =>
                          x.id === rule.id ? { ...x, allowShared: e.target.checked } : x,
                        ),
                      })
                    }
                  />
                  {t(
                    'هم‌زمانی با شرط‌های هم‌اولویت مجاز است',
                    'Allow other winning rules at the same priority',
                  )}
                </label>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    const winRules = draft.winRules.filter((x) => x.id !== rule.id);
                    patch({
                      winRules,
                      requiredCapabilities: winRules.some((entry) => entry.winnerPlayers)
                        ? draft.requiredCapabilities
                        : draft.requiredCapabilities.filter(
                            (capability) => capability !== 'individual-winners.v1',
                          ),
                    });
                  }}
                >
                  {t('حذف شرط برد', 'Remove win rule')}
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="secondary"
              icon="plus"
              onClick={() =>
                patch({
                  winRules: [
                    ...draft.winRules,
                    {
                      id: newId('win'),
                      when: { op: 'literal', value: false },
                      checkpoint: 'manual',
                      winnerTeamIds: [draft.teams[0].id],
                      priority: 0,
                      allowShared: false,
                      ruleRefs: [],
                    },
                  ],
                })
              }
            >
              {t('افزودن شرط برد', 'Add win condition')}
            </Button>
          </div>
        </details>
        <details className="builder-section">
          <summary>{t('۷ · منابع و تصمیم‌های باز', '7 · Sources and unresolved decisions')}</summary>
          <div>
            {draft.provenance.sources.map((s) => (
              <div className="builder-item" key={s.id}>
                <div className="builder-grid">
                  <Field label={t('عنوان منبع', 'Source title')}>
                    <input
                      value={s.title}
                      maxLength={1000}
                      onChange={(e) =>
                        patch({
                          provenance: {
                            ...draft.provenance,
                            sources: draft.provenance.sources.map((x) =>
                              x.id === s.id ? { ...x, title: e.target.value } : x,
                            ),
                          },
                        })
                      }
                    />
                  </Field>
                  <Field label={t('پیوند HTTP یا HTTPS', 'HTTP or HTTPS link')}>
                    <input
                      dir="ltr"
                      type="url"
                      value={s.url ?? ''}
                      onChange={(e) =>
                        patch({
                          provenance: {
                            ...draft.provenance,
                            sources: draft.provenance.sources.map((x) =>
                              x.id === s.id ? { ...x, url: e.target.value || null } : x,
                            ),
                          },
                        })
                      }
                    />
                  </Field>
                  <Field label={t('بند، صفحه یا زمان ویدیو', 'Section, page or video timecode')}>
                    <input
                      value={s.locator ?? ''}
                      onChange={(e) =>
                        patch({
                          provenance: {
                            ...draft.provenance,
                            sources: draft.provenance.sources.map((x) =>
                              x.id === s.id ? { ...x, locator: e.target.value || null } : x,
                            ),
                          },
                        })
                      }
                    />
                  </Field>
                </div>
                <p className="catalog-meta">
                  {t('تاریخ ثبت منبع', 'Recorded access date')}:{' '}
                  <bdi>{s.accessedAt ?? t('ثبت نشده', 'Not recorded')}</bdi>
                </p>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() =>
                    patch({
                      provenance: {
                        ...draft.provenance,
                        sources: draft.provenance.sources.filter((x) => x.id !== s.id),
                      },
                    })
                  }
                >
                  {t('حذف منبع', 'Remove source')}
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                patch({
                  provenance: {
                    ...draft.provenance,
                    sources: [
                      ...draft.provenance.sources,
                      {
                        id: newId('source'),
                        title: '',
                        url: null,
                        locator: null,
                        accessedAt: new Date().toISOString(),
                      },
                    ],
                  },
                })
              }
            >
              {t('افزودن منبع', 'Add source')}
            </Button>
            <Field
              label={t(
                'قواعد یا استثناهای حل‌نشده؛ هر مورد در یک سطر',
                'Unresolved rules or exceptions; one per line',
              )}
            >
              <textarea
                rows={5}
                value={draft.provenance.unresolved.join('\n')}
                onChange={(e) =>
                  patch({ provenance: { ...draft.provenance, unresolved: splitLines(e.target.value) } })
                }
              />
            </Field>
          </div>
        </details>
        <details className="builder-section">
          <summary>
            {t('۸ · ورود، خروجی و مقایسه نسخه‌ها', '8 · Import, export and version comparison')}
          </summary>
          <div>
            <p>
              {t(
                'فایل داده‌ای JSON؛ همه اعضای بسته پیش از افزودن بررسی می‌شوند. نسخه موجود بازنویسی نمی‌شود.',
                'Data-only JSON. Every package member is validated before import. Existing versions are never overwritten.',
              )}{' '}
              {n(PACKAGE_MAX_SCENARIOS)}{' '}
              {t('سناریو و حداکثر ۴ مگابایت در هر بسته.', 'scenarios and at most 4 MiB per package.')}
            </p>
            <Field label={t('انتخاب بسته سناریو', 'Choose scenario package')}>
              <input
                className="builder-file"
                type="file"
                accept="application/json,.json"
                disabled={reading || saving}
                onChange={(e) => {
                  void readFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </Field>
            {reading && <p role="status">{t('در حال بررسی فایل…', 'Checking file…')}</p>}
            {stageError && (
              <p role="alert" className="catalog-wrap">
                {stageError}
              </p>
            )}
            <div className="actions catalog-spaced">
              <Button
                type="button"
                icon="download"
                variant="secondary"
                disabled={!result.valid}
                onClick={() => exportValues([draft])}
              >
                {t('خروجی پیش‌نویس معتبر', 'Export valid draft')}
              </Button>
              <Button
                type="button"
                icon="download"
                variant="ghost"
                disabled={!scenarios.length || scenarios.length > PACKAGE_MAX_SCENARIOS}
                onClick={() => exportValues(scenarios.map((s) => s.value))}
              >
                {t('خروجی نسخه‌های شخصی', 'Export personal versions')}
              </Button>
            </div>
            <Field label={t('مقایسه پیش‌نویس با نسخه ذخیره‌شده', 'Compare draft with saved version')}>
              <select value={compareId} onChange={(e) => setCompareId(e.target.value)}>
                <option value="">{t('انتخاب نسخه', 'Choose version')}</option>
                {setupRequest && (
                  <option value="setup-pinned-source">
                    {t('قواعد انتخاب‌شده پیش از ویرایش', 'Selected rules before editing')}
                  </option>
                )}
                {projectScenarios.map((s) => (
                  <option key={projectBuilderId(s)} value={projectBuilderId(s)}>
                    {t('مرجع پروژه: ', 'Project reference: ')}
                    {label(s.name)} · {s.version}
                  </option>
                ))}
                {scenarios.map((s) => (
                  <option key={s.id} value={s.id}>
                    {label(s.value.name)} · {s.value.version}
                  </option>
                ))}
              </select>
            </Field>
            <Button
              type="button"
              variant="secondary"
              disabled={!comparison}
              onClick={() => setShowDiff(true)}
            >
              {t('دیدن تغییرات', 'View changes')}
            </Button>
          </div>
        </details>
        <div className="builder-validation" aria-live="polite">
          {!result.valid && (
            <p>{t('پیش از ذخیره، خطاهای ساختار را برطرف کنید.', 'Fix structural errors before saving.')}</p>
          )}
          {result.issues.length > 0 && (
            <ul>
              {result.issues.slice(0, 15).map((issue, i) => (
                <li key={i}>{issueText(issue, t)}</li>
              ))}
            </ul>
          )}
        </div>
        <div className="builder-sticky">
          <div className="actions">
            {setup && (
              <Button
                icon="check"
                disabled={
                  returnBusy ||
                  saving ||
                  persisted.conflict ||
                  !result.valid ||
                  !titlePresent ||
                  sourceChanged ||
                  (exists && !matchingSaved)
                }
                onClick={() => void save(true)}
              >
                {returnBusy
                  ? t('در حال ذخیره…', 'Saving…')
                  : matchingSaved
                    ? t('استفاده از نسخه ذخیره‌شده در آماده‌سازی', 'Use saved version in setup')
                    : t('ذخیره و استفاده در آماده‌سازی', 'Save and use in setup')}
              </Button>
            )}
            <Button
              icon="check"
              variant={setup ? 'secondary' : 'primary'}
              disabled={
                returnBusy ||
                saving ||
                !session ||
                persisted.conflict ||
                !result.valid ||
                !titlePresent ||
                exists
              }
              onClick={() => void save()}
            >
              {saving ? t('در حال ذخیره…', 'Saving…') : t('ذخیره نسخه جدید', 'Save new version')}
            </Button>
            {setup && (
              <Button
                variant="secondary"
                disabled={returnBusy || saving}
                onClick={() => void leaveBuilder(setupLocation())}
              >
                {t('بازگشت به آماده‌سازی', 'Back to setup')}
              </Button>
            )}
            <Button variant="secondary" icon="target" onClick={() => setCheckOpen(true)}>
              {t('بررسی ساختار', 'Check structure')}
            </Button>
            {exists && (
              <Button variant="ghost" onClick={() => patch({ version: nextVersion(draft.version) })}>
                {t('شماره نسخه بعدی', 'Next version number')}
              </Button>
            )}
          </div>
          <p className="builder-status">
            {persisted.conflict
              ? t(
                  'ذخیره پیش‌نویس متوقف شد؛ برای جلوگیری از بازنویسی، صفحه را با داده تازه باز کنید.',
                  'Draft saving stopped. Reload the latest data to avoid overwriting another tab.',
                )
              : persisted.pending
                ? t('در حال ذخیره پیش‌نویس محلی…', 'Saving the local draft…')
                : session
                  ? t(
                      'پیش‌نویس در این فضای محلی نگهداری می‌شود؛ برای افزودن به کتابخانه، نسخه را ذخیره کنید.',
                      'The draft is kept in this local workspace. Save a version to add it to the library.',
                    )
                  : t('پیش‌نویس فعلاً فقط در این صفحه است.', 'The draft currently exists only on this page.')}
          </p>
        </div>
        {checkOpen && (
          <Modal
            title={t('بررسی ساختار سناریو', 'Scenario structural check')}
            onClose={() => setCheckOpen(false)}
            wide
          >
            <Badge tone={result.valid ? 'good' : 'danger'}>
              {result.valid
                ? t('ساختار قابل ذخیره', 'Structure can be saved')
                : t('ساختار نامعتبر', 'Invalid structure')}
            </Badge>
            <p>
              {t(
                'فقط شکل داده، ارجاع‌ها، محدودیت ترکیب و مسیر مراحل بررسی شده است. هیچ دور واقعی یا نتیجه نقش شبیه‌سازی نشده است.',
                'Only data shape, references, preset constraints and phase paths were checked. No real round or role outcome was simulated.',
              )}
            </p>
            <ul>
              {result.issues.map((issue, i) => (
                <li key={i}>{issueText(issue, t)}</li>
              ))}
              {notes.map((note, i) => (
                <li key={`n-${i}`}>
                  {t(
                    ...(noteLabels[note.code] ?? [
                      'این بخش نیازمند بررسی است.',
                      'This section needs review.',
                    ]),
                  )}
                </li>
              ))}
            </ul>
            {(result.issues.length > 0 || notes.length > 0) && (
              <details>
                <summary>{t('جزئیات فنی بررسی', 'Technical check details')}</summary>
                <ul>
                  {result.issues.map((issue, i) => (
                    <li key={`issue-${i}`}>
                      <code>{issue.code}</code>{' '}
                      {issue.path?.length ? <bdi>{issue.path.join(' › ')}</bdi> : null}
                    </li>
                  ))}
                  {notes.map((note, i) => (
                    <li key={`note-${i}`}>
                      <code>{note.code}</code> <bdi>{note.detail}</bdi>
                    </li>
                  ))}
                </ul>
              </details>
            )}
            <p>
              {n(draft.teams.length)} {t('تیم', 'teams')} · {n(draft.roles.length)} {t('نقش', 'roles')} ·{' '}
              {n(draft.phases.length)} {t('مرحله', 'phases')}
            </p>
            <Badge tone="warn">
              {t(
                'اعتبار منبع و آزمون مستقل از این بررسی به دست نمی‌آید',
                'Source authority and independent tests are not established by this check',
              )}
            </Badge>
          </Modal>
        )}
        {showDiff && comparison && (
          <Modal title={t('تغییرات نسخه', 'Version changes')} onClose={() => setShowDiff(false)} wide>
            <p>
              {t(
                'حداکثر ۲۰۰ تغییر نمایش داده می‌شود؛ نقش‌ها و توانایی‌ها با شناسه مقایسه می‌شوند.',
                'Up to 200 changes are shown; roles and abilities are matched by their IDs.',
              )}
            </p>
            {diff.length ? (
              <div className="builder-diff-wrapper">
                <table className="builder-diff">
                  <thead>
                    <tr>
                      <th>{t('فیلد', 'Field')}</th>
                      <th>{t('نسخه ذخیره‌شده', 'Saved version')}</th>
                      <th>{t('پیش‌نویس', 'Draft')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {diff.map((change, i) => (
                      <tr key={i}>
                        <td>
                          <bdi>{change.path}</bdi>
                        </td>
                        <td>
                          <code>{change.before}</code>
                        </td>
                        <td>
                          <code>{change.after}</code>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p>{t('تغییری نیست.', 'No changes.')}</p>
            )}
          </Modal>
        )}
        {stage && (
          <Modal
            title={t('پیش‌نمایش ورود بسته', 'Package import preview')}
            onClose={() => {
              if (!saving) setStage(null);
            }}
            wide
          >
            <p>
              {t(
                'همه تعریف‌ها از نظر ساختار پذیرفته شدند. هر نسخه جدا افزوده می‌شود؛ افزودن یک مورد به معنی موفقیت کل بسته نیست. ادعای رسمی یا آزموده بودن فایل اعتبار ایجاد نمی‌کند.',
                'All definitions passed structural validation. Add versions individually; one successful addition does not mean the whole package succeeded. Claims of official or tested status do not grant trust.',
              )}
            </p>
            <p role="status">
              {n(stageSaved.length)} / {n(stage.length)}{' '}
              {t('در این نوبت افزوده شد', 'added in this import session')}
            </p>
            {stage.map((s) => {
              const key = scenarioKey(s),
                state = classifyImport(
                  s,
                  scenarios.map((x) => x.value),
                );
              return (
                <article key={key} className="builder-item">
                  <h3>
                    {label(s.name)} · <bdi>{s.version}</bdi>
                  </h3>
                  <p className="catalog-meta">
                    <bdi>{s.id}</bdi>
                  </p>
                  <Badge
                    tone={state === 'conflict' ? 'danger' : state === 'duplicate' ? 'neutral' : 'accent'}
                  >
                    {stageSaved.includes(key)
                      ? t('این نسخه افزوده شد', 'This version was added')
                      : state === 'duplicate'
                        ? t('نسخه یکسان موجود است', 'Identical version already exists')
                        : state === 'conflict'
                          ? t(
                              'تعارض: شناسه و نسخه یکسان با محتوای متفاوت',
                              'Conflict: same ID and version, different content',
                            )
                          : t('نسخه تازه', 'New version')}
                  </Badge>
                  <p>
                    {n(s.roles.length)} {t('نقش', 'roles')} · {n(s.phases.length)} {t('مرحله', 'phases')}
                  </p>
                  <p>{label(s.description)}</p>
                  {state === 'conflict' && (
                    <p>
                      {t(
                        'فایل را با شماره نسخه جدید اصلاح کنید؛ داده قبلی جایگزین نمی‌شود.',
                        'Give the definition a new version in its source file; existing data will not be replaced.',
                      )}
                    </p>
                  )}
                  <Button
                    disabled={!session || saving || state !== 'new' || stageSaved.includes(key)}
                    onClick={() => void importOne(s)}
                  >
                    {t('افزودن این نسخه', 'Add this version')}
                  </Button>
                </article>
              );
            })}
          </Modal>
        )}
      </fieldset>
    </div>
  );
}
