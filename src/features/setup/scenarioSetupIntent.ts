const validKey = (value: unknown): value is string =>
  typeof value === 'string' &&
  value.length > 0 &&
  value.length <= 256 &&
  !/[\u0000-\u001f\u007f]/.test(value);

export function scenarioSetupPath(key: string): string {
  if (!validKey(key)) throw new Error('INVALID_SCENARIO_KEY');
  return `/new?${new URLSearchParams({ scenario: key })}`;
}

/** Existing copy, favorite, group and distributor destinations keep their own intent. */
export function parseScenarioSetupIntent(parameters: URLSearchParams): string | null | undefined {
  if (!parameters.has('scenario')) return undefined;
  if (['copy', 'favorite', 'group', 'task'].some((key) => parameters.has(key))) return undefined;
  const values = parameters.getAll('scenario');
  return values.length === 1 && validKey(values[0]) ? values[0] : null;
}
