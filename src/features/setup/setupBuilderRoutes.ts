import { setupDraftId, setupRouteKey } from '../../app/setup';
import { validateJsonSafety } from '../../domain/safety';
import { SetupBuilderError, validSetupBuilderId } from './setupBuilderRequest';

export type SetupOrigin =
  | { readonly kind: 'new' }
  | { readonly kind: 'distributor' }
  | { readonly kind: 'copy' | 'favorite' | 'group'; readonly id: string };

function checkedOrigin(origin: SetupOrigin): SetupOrigin {
  if (
    validateJsonSafety(origin).valid &&
    origin &&
    typeof origin === 'object' &&
    Object.hasOwn(origin, 'kind')
  ) {
    const kind = origin.kind;
    if ((kind === 'new' || kind === 'distributor') && Object.keys(origin).length === 1) return origin;
    if (
      (kind === 'copy' || kind === 'favorite' || kind === 'group') &&
      Object.keys(origin).length === 2 &&
      Object.hasOwn(origin, 'id') &&
      validSetupBuilderId(origin.id, 128)
    )
      return origin;
  }
  throw new SetupBuilderError('INVALID_REQUEST');
}

export function setupOriginOf(
  copyId?: string,
  favoriteId?: string,
  task?: 'distributor',
  groupId?: string,
): SetupOrigin {
  return checkedOrigin(
    copyId
      ? { kind: 'copy', id: copyId }
      : favoriteId
        ? { kind: 'favorite', id: favoriteId }
        : groupId
          ? { kind: 'group', id: groupId }
          : task === 'distributor'
            ? { kind: 'distributor' }
            : { kind: 'new' },
  );
}

export function setupOriginDraftId(origin: SetupOrigin): string {
  checkedOrigin(origin);
  return setupDraftId(
    origin.kind === 'copy' ? origin.id : undefined,
    origin.kind === 'favorite' ? origin.id : undefined,
    origin.kind === 'distributor' ? 'distributor' : undefined,
    origin.kind === 'group' ? origin.id : undefined,
  );
}

export function setupOriginRouteKey(origin: SetupOrigin): string {
  checkedOrigin(origin);
  return setupRouteKey(
    origin.kind === 'copy' ? origin.id : undefined,
    origin.kind === 'favorite' ? origin.id : undefined,
    origin.kind === 'distributor' ? 'distributor' : undefined,
    origin.kind === 'group' ? origin.id : undefined,
  );
}

export function setupPath(origin: SetupOrigin): string {
  checkedOrigin(origin);
  if (origin.kind === 'new') return '/new';
  const parameters = new URLSearchParams();
  if (origin.kind === 'distributor') parameters.set('task', 'distributor');
  else parameters.set(origin.kind, origin.id);
  return `/new?${parameters}`;
}

export function setupBuilderPath(origin: SetupOrigin, requestId: string): string {
  checkedOrigin(origin);
  if (!validSetupBuilderId(requestId)) throw new SetupBuilderError('INVALID_REQUEST');
  const parameters = new URLSearchParams({ setupKind: origin.kind });
  if ('id' in origin) parameters.set('setupId', origin.id);
  parameters.set('setupEdit', requestId);
  return `/builder?${parameters}`;
}

export function parseSetupBuilderRoute(
  parameters: URLSearchParams,
): { readonly origin: SetupOrigin; readonly requestId: string } | null | undefined {
  if (parameters.size === 0) return undefined;
  if (parameters.size > 3) return null;
  const allowed = new Set(['setupKind', 'setupId', 'setupEdit']);
  for (const key of parameters.keys())
    if (!allowed.has(key) || parameters.getAll(key).length !== 1) return null;
  const kind = parameters.get('setupKind');
  const requestId = parameters.get('setupEdit');
  if (!validSetupBuilderId(requestId)) return null;
  if (kind === 'new' || kind === 'distributor')
    return parameters.has('setupId') ? null : { origin: { kind }, requestId };
  const id = parameters.get('setupId');
  if ((kind === 'copy' || kind === 'favorite' || kind === 'group') && validSetupBuilderId(id, 128))
    return { origin: { kind, id }, requestId };
  return null;
}

export function setupBuilderDraftId(origin: SetupOrigin, requestId: string): string {
  if (!validSetupBuilderId(requestId)) throw new SetupBuilderError('INVALID_REQUEST');
  const originKey = setupOriginRouteKey(origin);
  return `draft.builder.setup.${originKey.length}:${originKey}:${requestId}`;
}
