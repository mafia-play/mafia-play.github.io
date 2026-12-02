import { useEffect, useMemo, useRef, useState } from 'react';
import { useDraft } from '../../app/useDraft';
import { newId } from '../../app/utilities';
import { canonicalJson } from '../../storage/json';
import type { ScenarioDefinition } from '../../domain/types';
import { Badge, Button, Field, Modal } from '../../ui/components';
import { usePrefs } from '../../ui/preferences';
import { LocalizedFields } from './BuilderControls';
import { nextVersion, scenarioKey } from './packages';
import {
  addComposerSource,
  chooseCompositionContract,
  compileComposition,
  compositionOmissions,
  emptyCompositionDraft,
  pinComposerSource,
  scenarioDigest,
  validCompositionDraft,
  type ComposerSource,
  type ComposerTeamDestination,
  type CompositionDraftV1,
  type CompositionPreview,
} from './composer';

interface SourceAvailability {
  readonly sourceHash: string;
  readonly status: 'matching' | 'missing' | 'changed';
  readonly stamp: string;
}

/** Catalog absence never causes a source snapshot to be substituted. */
export async function composerSourceAvailability(
  sources: readonly ComposerSource[],
  available: readonly ScenarioDefinition[],
): Promise<SourceAvailability[]> {
  return Promise.all(
    sources.map(async (source) => {
      const matches = available.filter(
        (entry) => entry.id === source.scenarioId && entry.version === source.version,
      );
      const hashes = [...new Set(await Promise.all(matches.map(scenarioDigest)))].sort();
      const status = !hashes.length
        ? 'missing'
        : hashes.length === 1 && hashes[0] === source.sha256
          ? 'matching'
          : 'changed';
      return { sourceHash: source.sha256, status, stamp: `${status}:${hashes.join(':')}` };
    }),
  );
}

export interface CompositionEditorProps {
  readonly draftKey: string;
  readonly available: readonly ScenarioDefinition[];
  readonly onUse: (scenario: ScenarioDefinition) => Promise<boolean>;
  readonly onClose: () => void;
}

export function CompositionEditor({ draftKey, available, onUse, onClose }: CompositionEditorProps) {
  const { t, n, prefs } = usePrefs();
  const persisted = useDraft<CompositionDraftV1>(
    `draft.composition.${draftKey}`,
    () => emptyCompositionDraft(newId('scenario')),
    validCompositionDraft,
  );
  const draft = persisted.value;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [candidate, setCandidate] = useState<ScenarioDefinition | null>(null);
  const [preview, setPreview] = useState<{ fingerprint: string; value: CompositionPreview } | null>(null);
  const [availability, setAvailability] = useState<SourceAvailability[]>([]);
  const [reviewed, setReviewed] = useState<ReadonlySet<string>>(new Set());
  const alive = useRef(true);
  const latest = useRef({ draft, available, persisted });
  latest.current = { draft, available, persisted };
  const pinSignature = JSON.stringify(
    draft.sources.map((source) => [source.scenarioId, source.version, source.sha256]),
  );
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  useEffect(() => {
    let active = true;
    setAvailability([]);
    void composerSourceAvailability(draft.sources, available)
      .then((value) => {
        if (active && alive.current) setAvailability(value);
      })
      .catch(() => {
        if (active && alive.current)
          setError(t('نسخه‌های منبع قابل بررسی نیستند.', 'Source versions could not be checked.'));
      });
    return () => {
      active = false;
    };
  }, [pinSignature, available, prefs.language]);
  const label = (value: { fa: string; en: string }) => value[prefs.language] || value.fa || value.en;
  const sourceLabel = (source: ComposerSource) =>
    `${label(source.name)} · ${source.scenarioId} · ${source.version}`;
  const base = draft.sources.find((source) => source.sha256 === draft.contractSourceHash);
  const omissions = useMemo(() => compositionOmissions(draft), [draft]);
  const candidateIndex = useMemo(
    () =>
      candidate
        ? available.findIndex(
            (definition) =>
              definition.id === candidate.id &&
              definition.version === candidate.version &&
              canonicalJson(definition) === canonicalJson(candidate),
          )
        : -1,
    [candidate, available],
  );
  const total = draft.roles.reduce((sum, entry) => sum + entry.count, 0);
  const fingerprint = canonicalJson(draft);
  const previewCurrent = preview?.fingerprint === fingerprint ? preview.value : null;
  const blocked = busy || !persisted.ready || persisted.conflict;
  const current = (captured: CompositionDraftV1) =>
    alive.current && latest.current.draft === captured && !latest.current.persisted.conflict;
  const change = (value: CompositionDraftV1, acknowledge = false) => {
    if (blocked) return;
    setPreview(null);
    setError('');
    persisted.update({ ...value, manualAcknowledged: acknowledge ? value.manualAcknowledged : false });
  };
  const explain = (caught: unknown): string => {
    const code = caught instanceof Error ? caught.message : '';
    const messages: Record<string, [string, string]> = {
      COMPOSITION_DECK_SIZE: [
        'جمع کارت‌ها باید بین ۱ تا ۱۰۰۰ باشد.',
        'The deck must contain between 1 and 1000 cards.',
      ],
      COMPOSITION_ACKNOWLEDGMENT_REQUIRED: [
        'توافق داوری دستی را بررسی و تایید کنید.',
        'Review and acknowledge the manual rule agreement.',
      ],
      COMPOSITION_CONTRACT_REQUIRED: ['منبع مسیر مراحل را مشخص کنید.', 'Choose the phase-graph source.'],
      COMPOSITION_PHASE_BINDING_REQUIRED: [
        'مقصد همه مراحل منبع را انتخاب کنید.',
        'Choose a destination for every source phase.',
      ],
      COMPOSITION_DUPLICATE_SOURCE: [
        'این شناسه و نسخه قبلا انتخاب شده است.',
        'This source ID and version is already selected.',
      ],
      COMPOSITION_PIN_CHANGED: [
        'محتوای نسخه ذخیره‌شده با اثر انگشت آن برابر نیست.',
        'A captured source no longer matches its fingerprint.',
      ],
      COMPOSITION_SOURCE_CONFLICT: [
        'دو منبع برای یک شناسه و نسخه، محتوای متفاوت دارند.',
        'Sources disagree on the content of one ID and version.',
      ],
      COMPOSITION_PLAYER_PREDICATE: [
        'شرط مسیر مراحل به شناسه بازیکن وابسته است. منبع دیگری برای مسیر انتخاب کنید.',
        'A phase transition depends on a source player ID. Choose another phase-graph source.',
      ],
      COMPOSITION_LIMIT: [
        'ترکیب از محدودیت اندازه یا تعداد تعریف‌ها بیشتر است.',
        'The composition exceeds a definition or data-size limit.',
      ],
      COMPOSITION_LINEAGE_LIMIT: [
        'زنجیره منابع از حد قابل نگهداری بیشتر است.',
        'The source ancestry exceeds its storage limit.',
      ],
      COMPOSITION_HASH_UNAVAILABLE: [
        'بررسی اثر انگشت در این مرورگر در دسترس نیست.',
        'Fingerprint checking is unavailable in this browser.',
      ],
      COMPOSITION_RESTRICTIONS: [
        'محدودیت تعداد، وابستگی یا ناسازگاری نقش‌ها رعایت نشده است.',
        'A role count, companion requirement or exclusion is not satisfied.',
      ],
    };
    const issues =
      caught && typeof caught === 'object' && 'issues' in caught
        ? (caught as { issues: readonly { code: string; path?: readonly (string | number)[] }[] }).issues
        : [];
    const detail = issues
      ?.slice(0, 6)
      .map((issue) => `${issue.code}${issue.path?.length ? ` (${issue.path.join('.')})` : ''}`)
      .join(' · ');
    return `${t(...(messages[code] ?? ['ترکیب ساخته نشد. انتخاب‌ها و نسخه‌های منبع را بررسی کنید.', 'The composition could not be generated. Review the selections and source versions.']))}${detail ? ` ${detail}` : ''}`;
  };
  const add = async () => {
    if (blocked || !candidate) return;
    const definition = candidate;
    const definitionFingerprint = canonicalJson(definition);
    const stillSelected = () =>
      latest.current.available.some(
        (entry) =>
          entry.id === definition.id &&
          entry.version === definition.version &&
          canonicalJson(entry) === definitionFingerprint,
      );
    if (!stillSelected()) {
      setError(
        t(
          'منبع انتخاب‌شده تغییر کرده یا حذف شده است. دوباره نسخه دقیق را انتخاب کنید.',
          'The selected source changed or was removed. Choose the exact version again.',
        ),
      );
      return;
    }
    const captured = draft;
    setBusy(true);
    setError('');
    try {
      const pin = await pinComposerSource(definition);
      if (!current(captured)) return;
      if (!stillSelected()) {
        setError(
          t(
            'منبع انتخاب‌شده تغییر کرده یا حذف شده است. دوباره نسخه دقیق را انتخاب کنید.',
            'The selected source changed or was removed. Choose the exact version again.',
          ),
        );
        return;
      }
      persisted.update(addComposerSource(captured, pin));
      setCandidate(null);
      setPreview(null);
    } catch (caught) {
      if (current(captured)) setError(explain(caught));
    } finally {
      if (alive.current) setBusy(false);
    }
  };
  const generate = async () => {
    if (blocked) return;
    const captured = draft;
    setBusy(true);
    setError('');
    setPreview(null);
    try {
      const value = await compileComposition(captured);
      if (current(captured)) setPreview({ fingerprint: canonicalJson(captured), value });
    } catch (caught) {
      if (current(captured)) setError(explain(caught));
    } finally {
      if (alive.current) setBusy(false);
    }
  };
  const use = async () => {
    if (blocked || !previewCurrent) return;
    const captured = draft;
    setBusy(true);
    setError('');
    try {
      const value = await compileComposition(captured);
      if (!current(captured)) return;
      const availableAtReview = latest.current.available;
      const status = await composerSourceAvailability(captured.sources, availableAtReview);
      if (!current(captured)) return;
      if (latest.current.available !== availableAtReview) {
        setError(
          t(
            'کتابخانه هنگام بررسی تغییر کرد. دوباره پیش‌نمایش را بررسی کنید.',
            'The library changed during review. Generate and review the preview again.',
          ),
        );
        setPreview(null);
        return;
      }
      setAvailability(status);
      if (
        status.some(
          (entry) => entry.status !== 'matching' && !reviewed.has(`${entry.sourceHash}:${entry.stamp}`),
        )
      ) {
        setError(
          t(
            'یکی از منابع تغییر کرده یا حذف شده است. نسخه نگه‌داشته‌شده را صریحا بررسی کنید.',
            'A source changed or was removed. Explicitly review its retained version.',
          ),
        );
        return;
      }
      if (canonicalJson(value.scenario) !== canonicalJson(previewCurrent.scenario)) {
        setPreview(null);
        setError(
          t(
            'پیش‌نمایش تغییر کرده است. دوباره آن را بررسی کنید.',
            'The preview changed. Generate and review it again.',
          ),
        );
        return;
      }
      if (!(await persisted.flush()) || !current(captured)) return;
      if (latest.current.available !== availableAtReview) {
        setError(
          t(
            'کتابخانه هنگام بررسی تغییر کرد. دوباره پیش‌نمایش را بررسی کنید.',
            'The library changed during review. Generate and review the preview again.',
          ),
        );
        setPreview(null);
        return;
      }
      if (await onUse(value.scenario)) {
        if (alive.current) onClose();
      }
    } catch (caught) {
      if (current(captured)) setError(explain(caught));
    } finally {
      if (alive.current) setBusy(false);
    }
  };
  const teamOptions: { destination: ComposerTeamDestination; title: string }[] = [
    ...draft.sources.flatMap((source) =>
      source.snapshot.teams.map((team) => ({
        destination: { kind: 'source' as const, sourceHash: source.sha256, teamId: team.id },
        title: `${label(team.name)} · ${sourceLabel(source)} · ${team.id}`,
      })),
    ),
    ...draft.customTeams.map((team) => ({
      destination: { kind: 'custom' as const, teamId: team.id },
      title: `${label(team.name)} · ${t('تیم شخصی', 'Custom team')}`,
    })),
  ];

  return (
    <Modal title={t('ترکیب نقش از چند سناریو', 'Compose roles from scenarios')} onClose={onClose} wide>
      <div className="composition-editor">
        <p>
          {t(
            'نسخه‌های دقیق را انتخاب کنید. خروجی یک سناریوی شخصی با داوری دستی است؛ داده منبع و پیش‌نویس فعلی تا تایید استفاده تغییر نمی‌کنند.',
            'Choose exact versions. The result is a custom scenario with manual moderation. Sources and the current Builder draft stay intact until you choose to use the result.',
          )}
        </p>
        {!persisted.ready && (
          <p role="status">{t('در حال بازیابی ورودی ترکیب…', 'Recovering composition inputs…')}</p>
        )}
        {persisted.conflict && (
          <p role="alert">
            {t(
              'ذخیره ورودی ترکیب متوقف شد. پیش‌نویس فعلی حفظ شده است؛ نسخه تازه را باز کنید.',
              'Composition saving stopped. The current draft is retained; reopen the latest version.',
            )}
          </p>
        )}
        <fieldset disabled={blocked} className="builder-item">
          <legend>{t('نسخه‌های منبع', 'Source versions')}</legend>
          <Field label={t('افزودن یک نسخه دقیق', 'Add an exact version')}>
            <select
              value={candidate ? (candidateIndex < 0 ? 'unavailable' : String(candidateIndex)) : ''}
              onChange={(event) => {
                const definition = event.target.value === '' ? null : available[Number(event.target.value)];
                setCandidate(definition ? structuredClone(definition) : null);
                setError('');
              }}
            >
              <option value="">{t('انتخاب منبع', 'Choose source')}</option>
              {candidate && candidateIndex < 0 && (
                <option value="unavailable">
                  {t(
                    'انتخاب قبلی تغییر کرده؛ دوباره انتخاب کنید',
                    'Previous selection changed; choose again',
                  )}
                </option>
              )}
              {available.map((definition, index) => (
                <option
                  key={`${scenarioKey(definition)}:${index}`}
                  value={index}
                  disabled={draft.sources.some(
                    (source) => source.scenarioId === definition.id && source.version === definition.version,
                  )}
                >
                  {label(definition.name)} · {definition.id} · {definition.version}
                </option>
              ))}
            </select>
          </Field>
          <Button
            type="button"
            variant="secondary"
            disabled={!candidate || candidateIndex < 0}
            onClick={() => void add()}
          >
            {t('افزودن منبع بدون کارت', 'Add source without cards')}
          </Button>
          {draft.sources.map((source) => {
            const state = availability.find((entry) => entry.sourceHash === source.sha256);
            const reviewKey = state ? `${state.sourceHash}:${state.stamp}` : '';
            return (
              <article className="builder-item" key={source.sha256}>
                <strong>{sourceLabel(source)}</strong>
                <details>
                  <summary>{t('اثر انگشت و نسخه نگه‌داشته‌شده', 'Fingerprint and retained version')}</summary>
                  <p>
                    <bdi>{source.sha256}</bdi>
                  </p>
                  <p>
                    {t(
                      'منبع هنگام انتخاب کپی شده است. این اثر انگشت اعتبار ناشر یا آزمون قواعد را تایید نمی‌کند.',
                      'The source was copied when selected. This fingerprint does not verify publisher authority or rule tests.',
                    )}
                  </p>
                </details>
                {state && state.status !== 'matching' && (
                  <p>
                    <Badge tone="warn">
                      {state.status === 'missing'
                        ? t(
                            'منبع محلی موجود نیست؛ کپی دقیق حفظ شده',
                            'Local source unavailable; exact copy retained',
                          )
                        : t(
                            'نسخه محلی تغییر کرده؛ کپی قبلی حفظ شده',
                            'Local version changed; previous copy retained',
                          )}
                    </Badge>
                    {reviewed.has(reviewKey) ? (
                      <span>{t('نسخه نگه‌داشته‌شده بررسی شد.', 'Retained version reviewed.')}</span>
                    ) : (
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => setReviewed(new Set([...reviewed, reviewKey]))}
                      >
                        {t('استفاده از نسخه نگه‌داشته‌شده', 'Use the retained version')}
                      </Button>
                    )}
                  </p>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    const removesBase = draft.contractSourceHash === source.sha256;
                    change({
                      ...draft,
                      sources: draft.sources.filter((entry) => entry.sha256 !== source.sha256),
                      roles: draft.roles.filter((entry) => entry.sourceHash !== source.sha256),
                      teamBindings: draft.teamBindings.filter((entry) => entry.sourceHash !== source.sha256),
                      phaseBindings: draft.phaseBindings
                        .filter((entry) => entry.sourceHash !== source.sha256)
                        .map((entry) => (removesBase ? { ...entry, contractPhaseId: null } : entry)),
                      contractSourceHash: removesBase ? null : draft.contractSourceHash,
                    });
                  }}
                >
                  {t('برداشتن از این ترکیب', 'Remove from this composition')}
                </Button>
              </article>
            );
          })}
        </fieldset>
        <fieldset disabled={blocked} className="builder-item">
          <legend>{t('نام و مسیر مراحل', 'Name and phase graph')}</legend>
          <LocalizedFields
            label={['نام ترکیب', 'Composition name']}
            value={draft.name}
            onChange={(name) => change({ ...draft, name })}
          />
          <p>
            <bdi>
              {draft.outputId} · {draft.outputVersion}
            </bdi>{' '}
            <Button
              type="button"
              variant="ghost"
              onClick={() => change({ ...draft, outputVersion: nextVersion(draft.outputVersion) })}
            >
              {t('شماره نسخه بعدی', 'Next version number')}
            </Button>
          </p>
          <Field label={t('منبع مسیر و آغاز مراحل', 'Source for phase graph and start')}>
            <select
              value={draft.contractSourceHash ?? ''}
              onChange={(event) => {
                if (event.target.value) change(chooseCompositionContract(draft, event.target.value));
              }}
            >
              <option value="">{t('انتخاب صریح منبع مراحل', 'Choose the phase source explicitly')}</option>
              {draft.sources.map((source) => (
                <option key={source.sha256} value={source.sha256}>
                  {sourceLabel(source)}
                </option>
              ))}
            </select>
          </Field>
          {draft.sources.map((source) => (
            <div key={source.sha256}>
              <h3>{sourceLabel(source)}</h3>
              {source.snapshot.phases.map((phase) => {
                const binding = draft.phaseBindings.find(
                  (entry) => entry.sourceHash === source.sha256 && entry.phaseId === phase.id,
                );
                if (!binding)
                  return (
                    <p key={phase.id} role="alert">
                      {t(
                        'انتخاب مرحله ناقص است؛ منبع را بردارید و دوباره اضافه کنید.',
                        'A phase selection is incomplete. Remove and add the source again.',
                      )}
                    </p>
                  );
                return (
                  <Field key={phase.id} label={`${label(phase.name)} · ${phase.id} · ${source.scenarioId}`}>
                    <select
                      disabled={!base || source.sha256 === base.sha256}
                      value={binding.contractPhaseId ?? ''}
                      onChange={(event) =>
                        change({
                          ...draft,
                          phaseBindings: draft.phaseBindings.map((entry) =>
                            entry === binding
                              ? { ...entry, contractPhaseId: event.target.value || null }
                              : entry,
                          ),
                        })
                      }
                    >
                      <option value="">{t('انتخاب مقصد این مرحله', 'Choose this phase destination')}</option>
                      {base?.snapshot.phases.map((target) => (
                        <option key={target.id} value={target.id}>
                          {label(target.name)} · {target.id}
                        </option>
                      ))}
                    </select>
                  </Field>
                );
              })}
            </div>
          ))}
        </fieldset>
        <fieldset disabled={blocked} className="builder-item">
          <legend>{t('تیم‌های ترکیب', 'Composition teams')}</legend>
          <p>
            {t(
              'تیم‌های همنام یکی نمی‌شوند. تغییر مقصد تیم، محدودیت هدف و همه ارجاع‌های همان تیم را هم تغییر می‌دهد. فیلتر «همه تیم‌ها» همچنان همه بازیکنان ترکیب را پوشش می‌دهد.',
              'Teams with the same name stay separate. A team destination changes target filters and every reference to that source team. An any-team filter still covers the combined population.',
            )}
          </p>
          {draft.sources.flatMap((source) =>
            source.snapshot.teams.map((team) => {
              const binding = draft.teamBindings.find(
                (entry) => entry.sourceHash === source.sha256 && entry.teamId === team.id,
              );
              if (!binding)
                return (
                  <p key={`${source.sha256}:${team.id}`} role="alert">
                    {t(
                      'انتخاب تیم ناقص است؛ منبع را بردارید و دوباره اضافه کنید.',
                      'A team selection is incomplete. Remove and add the source again.',
                    )}
                  </p>
                );
              const value = JSON.stringify(binding.destination);
              return (
                <Field
                  key={`${source.sha256}:${team.id}`}
                  label={`${label(team.name)} · ${source.scenarioId} · ${source.version} · ${team.id}`}
                >
                  <select
                    value={value}
                    onChange={(event) =>
                      change({
                        ...draft,
                        teamBindings: draft.teamBindings.map((entry) =>
                          entry === binding
                            ? {
                                ...entry,
                                destination: JSON.parse(event.target.value) as ComposerTeamDestination,
                              }
                            : entry,
                        ),
                      })
                    }
                  >
                    {!teamOptions.some((option) => JSON.stringify(option.destination) === value) && (
                      <option value={value}>
                        {t('مقصد در دسترس نیست؛ انتخاب کنید', 'Destination unavailable; choose another')}
                      </option>
                    )}
                    {teamOptions.map((option) => (
                      <option
                        key={JSON.stringify(option.destination)}
                        value={JSON.stringify(option.destination)}
                      >
                        {option.title}
                      </option>
                    ))}
                  </select>
                </Field>
              );
            }),
          )}
          {draft.customTeams.map((team) => (
            <div key={team.id} className="builder-item">
              <LocalizedFields
                label={['نام تیم شخصی', 'Custom team name']}
                value={team.name}
                onChange={(name) =>
                  change({
                    ...draft,
                    customTeams: draft.customTeams.map((entry) =>
                      entry.id === team.id ? { ...entry, name } : entry,
                    ),
                  })
                }
              />
              <Button
                type="button"
                variant="ghost"
                disabled={draft.teamBindings.some(
                  (binding) =>
                    binding.destination.kind === 'custom' && binding.destination.teamId === team.id,
                )}
                onClick={() =>
                  change({ ...draft, customTeams: draft.customTeams.filter((entry) => entry.id !== team.id) })
                }
              >
                {t('حذف تیم بدون ارجاع', 'Remove unused team')}
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="secondary"
            disabled={draft.customTeams.length + draft.teamBindings.length >= 100}
            onClick={() =>
              change({
                ...draft,
                customTeams: [
                  ...draft.customTeams,
                  {
                    id: newId('team'),
                    name: { fa: 'تیم مستقل تازه', en: 'New independent team' },
                    symbol: 'star',
                  },
                ],
              })
            }
          >
            {t('افزودن تیم شخصی یا مستقل', 'Add a custom or independent team')}
          </Button>
        </fieldset>
        <fieldset disabled={blocked} className="builder-item">
          <legend>{t('کارت‌ها و نقش‌های همراه', 'Cards and companion roles')}</legend>
          <p>
            {t(
              'همه تعریف‌های منبع نگه داشته می‌شوند؛ نقش صفرکارتی هم می‌تواند وابستگی یا محدوده توانایی باشد. حداقل، حداکثر و ناسازگاری نقش‌های منبع پابرجاست. هیچ کارت همراهی خودکار اضافه نمی‌شود.',
              'All source definitions are retained. A zero-card role can still define a companion or ability scope. Native minimums, maximums and exclusions still apply. Companion cards are never added automatically.',
            )}
          </p>
          {draft.sources.map((source) => (
            <details key={source.sha256} open>
              <summary>{sourceLabel(source)}</summary>
              {source.snapshot.roles.map((role) => {
                const count = draft.roles.find(
                  (entry) => entry.sourceHash === source.sha256 && entry.roleId === role.id,
                );
                if (!count)
                  return (
                    <p key={role.id} role="alert">
                      {t(
                        'انتخاب نقش ناقص است؛ منبع را بردارید و دوباره اضافه کنید.',
                        'A role selection is incomplete. Remove and add the source again.',
                      )}
                    </p>
                  );
                return (
                  <div className="builder-item" key={role.id}>
                    <Field
                      label={`${label(role.name)} · ${source.scenarioId} · ${source.version} · ${role.id}`}
                      hint={`${t('حداقل', 'Minimum')}: ${n(role.minCopies)} · ${t('حداکثر', 'Maximum')}: ${role.maxCopies === null ? t('بدون سقف سناریو', 'No scenario cap') : n(role.maxCopies)}`}
                    >
                      <input
                        type="number"
                        min={0}
                        max={1000}
                        step={1}
                        value={count.count}
                        onChange={(event) => {
                          const value = Number(event.target.value);
                          if (Number.isSafeInteger(value) && value >= 0 && value <= 1000)
                            change({
                              ...draft,
                              roles: draft.roles.map((entry) =>
                                entry === count ? { ...entry, count: value } : entry,
                              ),
                            });
                        }}
                      />
                    </Field>
                    {role.requiresRoleIds.length > 0 && (
                      <p>
                        {t('همراه لازم', 'Required companions')}:{' '}
                        {role.requiresRoleIds
                          .map((id) => label(source.snapshot.roles.find((entry) => entry.id === id)!.name))
                          .join(' · ')}
                      </p>
                    )}
                    {role.excludesRoleIds.length > 0 && (
                      <p>
                        {t('نقش ناسازگار', 'Excluded roles')}:{' '}
                        {role.excludesRoleIds
                          .map((id) => label(source.snapshot.roles.find((entry) => entry.id === id)!.name))
                          .join(' · ')}
                      </p>
                    )}
                  </div>
                );
              })}
            </details>
          ))}
          <p role="status">
            {t('جمع کارت‌های انتخاب‌شده', 'Selected card total')}: {n(total)}
          </p>
        </fieldset>
        <fieldset disabled={blocked} className="builder-item">
          <legend>{t('توافق داوری دستی', 'Manual rule agreement')}</legend>
          <p>
            {t(
              'همه مراحل دستی هستند. شرط برد و رای‌گیری مرحله‌ای منبع منتقل نمی‌شود. ترتیب‌های منبع راهنمای اطلاعاتی هستند و اکشن‌های سناریوهای دیگر را مرتب نمی‌کنند. نتیجه، مصرف دستی و رای‌ها را با قواعد میز و دلیل ثبت کنید.',
              'Every phase is manual. Source win rules and staged ballots are omitted. Source orders are descriptive and do not order donor actions. Record outcomes, manual consumption and votes under the agreed table rules with a reason.',
            )}
          </p>
          <ul>
            {draft.sources.map((source) => (
              <li key={source.sha256}>
                {sourceLabel(source)}: {t('بردهای کنارگذاشته‌شده', 'Omitted wins')}{' '}
                {source.snapshot.winRules.map((rule) => rule.id).join(', ') || t('ندارد', 'None')};{' '}
                {t('رای‌گیری‌های کنارگذاشته‌شده', 'Omitted staged ballots')}{' '}
                {source.snapshot.phases
                  .filter((phase) => phase.voting)
                  .map(
                    (phase) =>
                      `${label(phase.name)} (${phase.voting!.stages.map((stage) => stage.id).join(', ')})`,
                  )
                  .join(' · ') || t('ندارد', 'None')}
                ; {t('مراحل دارای ترتیب یا حل خودکار', 'Phases with source order or automatic resolution')}{' '}
                {source.snapshot.phases
                  .filter(
                    (phase) =>
                      phase.resolution !== 'manual' ||
                      phase.collectionOrder.length ||
                      phase.effectOrder.length ||
                      phase.actorOrder,
                  )
                  .map((phase) => label(phase.name))
                  .join(' · ') || t('ندارد', 'None')}
                .
              </li>
            ))}
          </ul>
          <p>
            {t('برد', 'Wins')}: {n(omissions.wins)} · {t('رای‌گیری مرحله‌ای', 'Staged ballots')}:{' '}
            {n(omissions.votingPhases)} · {t('ترتیب مرحله', 'Phase orders')}: {n(omissions.orderedPhases)} ·{' '}
            {t('تفاوت مالکیت توانایی', 'Ability ownership differences')}: {n(omissions.ownershipMismatches)}
          </p>
          {base && (
            <p>
              {t(
                'روش مالکیت توانایی فقط از منبع مسیر مراحل می‌آید',
                'Ability ownership comes only from the phase-graph source',
              )}
              : {sourceLabel(base)}.{' '}
              {base.snapshot.abilityOwnership
                ? t('توانایی‌ها با مالکیت مستقل نگهداری می‌شوند.', 'Abilities use independent ownership.')
                : t('توانایی‌ها به نقش فعلی وابسته‌اند.', 'Abilities follow the current role.')}
            </p>
          )}
          <p>
            {t(
              'شرح، محدودیت هدف و سیاست مصرف توانایی‌ها حفظ می‌شود. رجیستری ابزار فقط تعریف ابزار است و چیزی توزیع نمی‌کند. منابع حل‌نشده و قابلیت‌های پشتیبانی‌نشده همچنان محدودیت دارند. این خروجی تایید ناشر یا تعادل نیست.',
              'Ability descriptions, target restrictions and consumption policies are retained. Item registries contain definitions and distribute nothing. Unresolved sources and unsupported capabilities retain their limits. The output has no publisher or balance certification.',
            )}
          </p>
          <p>
            {t(
              'ثبت اکشن ممکن است طبق سیاست اصلی توانایی در زمان ثبت، یک نوبت مصرف کند؛ دستی بودن مرحله این سیاست را عوض نمی‌کند.',
              'Recording an action can still consume a use under its original submission policy. Manual phase resolution does not change that policy.',
            )}
          </p>
          <label className="check">
            <input
              type="checkbox"
              checked={draft.manualAcknowledged}
              onChange={(event) => change({ ...draft, manualAcknowledged: event.target.checked }, true)}
            />
            {t(
              'داوری دستی و کنارگذاشتن قراردادهای برد، رای و ترتیب منبع را می‌پذیرم.',
              'I accept manual moderation and the omitted source win, vote and order contracts.',
            )}
          </label>
        </fieldset>
        {error && <p role="alert">{error}</p>}
        {previewCurrent && (
          <section className="builder-item" aria-label={t('پیش‌نمایش ترکیب', 'Composition preview')}>
            <h3>{label(previewCurrent.scenario.name)}</h3>
            <Badge tone="warn">{t('شخصی؛ داوری دستی', 'Custom; manual moderation')}</Badge>
            <p>
              {n(previewCurrent.playerCount)} {t('بازیکن', 'players')} ·{' '}
              {n(previewCurrent.scenario.roles.length)} {t('تعریف نقش', 'role definitions')} ·{' '}
              {n(previewCurrent.scenario.teams.length)} {t('تیم', 'teams')}
            </p>
            <ul>
              {previewCurrent.scenario.presets[0].roles.map((entry) => {
                const origin = previewCurrent.scenario.composition!.derivations.find(
                  (item) => item.kind === 'role' && item.outputId === entry.roleId,
                )!;
                const source = previewCurrent.scenario.composition!.sources.find(
                  (item) => item.sha256 === origin.sourceHash,
                )!;
                return (
                  <li key={entry.roleId}>
                    {label(previewCurrent.scenario.roles.find((role) => role.id === entry.roleId)!.name)} ·{' '}
                    {n(entry.count)} · {label(source.name)} ·{' '}
                    <bdi>
                      {source.scenarioId} · {source.version}
                    </bdi>
                  </li>
                );
              })}
            </ul>
            <p>
              {t(
                'با استفاده، پیش‌نویس باز فعلی جایگزین می‌شود. نسخه‌ای از منبع یا سناریوی ذخیره‌شده بازنویسی نمی‌شود. برای افزودن به کتابخانه، نسخه جدید را در سازنده ذخیره کنید.',
                'Using this result replaces the open Builder draft. Source and saved scenario versions are preserved. Save the new version in Builder to add it to the library.',
              )}
            </p>
          </section>
        )}
        <div className="actions">
          <Button
            type="button"
            variant="secondary"
            disabled={blocked || !draft.manualAcknowledged}
            onClick={() => void generate()}
          >
            {busy ? t('در حال بررسی…', 'Checking…') : t('ساخت پیش‌نمایش', 'Generate preview')}
          </Button>
          <Button type="button" disabled={blocked || !previewCurrent} onClick={() => void use()}>
            {t('استفاده از پیش‌نویس ساخته‌شده', 'Use generated draft')}
          </Button>
          <Button type="button" variant="ghost" onClick={onClose}>
            {t('بستن با حفظ ورودی‌ها', 'Close and retain inputs')}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
