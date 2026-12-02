import type { RoleOrigin } from '../domain/types';

export function roleOriginText(origin: RoleOrigin, language: 'fa' | 'en'): string {
  const name = origin.name[language] || origin.name.fa || origin.name.en || origin.scenarioId;
  return `${name} · ${origin.scenarioId} · ${origin.version} · ${origin.roleId}`;
}

export function roleControlText(
  name: string,
  origin: RoleOrigin | null | undefined,
  effectiveRoleId: string,
  language: 'fa' | 'en',
): string {
  if (!origin) return name;
  const definition = language === 'fa' ? 'شناسه تعریف' : 'Definition ID';
  return `${name} · ${roleOriginText(origin, language)} · ${definition}: ${effectiveRoleId}`;
}

/** Plain text only; a private caller renders this inside its existing disclosure boundary. */
export function roleOriginCaption(origin: RoleOrigin | null | undefined, language: 'fa' | 'en') {
  if (!origin) return null;
  const prefix =
    origin.kind === 'derived'
      ? language === 'fa'
        ? 'برگرفته از'
        : 'Derived from'
      : language === 'fa'
        ? 'تعریف شخصی'
        : 'Custom definition';
  return (
    <span className="role-origin-caption">
      {prefix}: <bdi>{roleOriginText(origin, language)}</bdi>
    </span>
  );
}
