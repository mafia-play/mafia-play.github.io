import { createGame } from '../../src/domain';
import type { CreateGameInput, GameState, ItemDefinition } from '../../src/domain';
import { createInput, run, syntheticScenario } from './fixtures';

export function itemDefinition(): ItemDefinition {
  return {
    id: 'TEST_ONLY_ITEM',
    name: { fa: 'TEST_ONLY آیتم خصوصی', en: 'TEST_ONLY_PRIVATE_ITEM_NAME' },
    description: { fa: 'TEST_ONLY توضیح خصوصی', en: 'TEST_ONLY_PRIVATE_ITEM_DESCRIPTION' },
    ruleRefs: ['TEST_ONLY_PRIVATE_ITEM_SOURCE'],
  };
}

export function itemInput(capability = true): CreateGameInput {
  const base = syntheticScenario();
  return {
    ...createInput(4),
    historyPolicy: 'budgeted-v1',
    scenario: {
      ...base,
      id: 'test-only-item-ledger',
      familyId: 'test-only-item-ledger',
      execution: 'assisted',
      requiredCapabilities: [
        ...base.requiredCapabilities,
        'sequential-resolution.v1',
        ...(capability ? ['item-ownership.v1'] : []),
      ],
      roles: base.roles.map((role) => ({ ...role, abilities: [] })),
      phases: base.phases.map((phase) => ({
        ...phase,
        resolution: 'sequential',
        wakeOrder: [],
        collectionOrder: [],
        effectOrder: [],
      })),
      items: { version: 1, definitions: [itemDefinition()] },
    },
  };
}

/** Explicit moderator inventory only, without scenario power claims. */
export function itemGame(capability = true): GameState {
  const created = createGame(itemInput(capability));
  if (created.status !== 'accepted') throw new Error('TEST_ONLY item creation refused');
  const allocated = run(created.nextState, {
    type: 'set-allocation',
    method: 'manual',
    allocation: created.nextState.players.map((player, index) => ({
      playerId: player.id,
      roleId: index === 0 ? 'observer' : index === 3 ? 'opponent' : 'ordinary',
    })),
  });
  return run(allocated.state, { type: 'start-game' }).state;
}

export function mintItem(state = itemGame(), quantity = 7, ownerPlayerId = 'p1') {
  return run(state, {
    type: 'create-item',
    itemId: 'TEST_ONLY_ITEM',
    ownerPlayerId,
    quantity,
    reason: 'TEST_ONLY_PRIVATE_CREATION_REASON',
  });
}
