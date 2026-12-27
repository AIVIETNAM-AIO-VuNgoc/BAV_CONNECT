import { associate } from './associations.js';
import { communityModels } from './community.js';
import { initModel } from './definition.js';
import { identityModels } from './identity.js';
import { marketplaceModels } from './marketplace.js';
import { messagingModels } from './messaging.js';
import { moderationModels } from './moderation.js';
import { transactionsModels } from './transactions.js';

const definitions = [
  ...identityModels,
  ...marketplaceModels,
  ...transactionsModels,
  ...communityModels,
  ...messagingModels,
  ...moderationModels,
];
export const businessTables = Object.freeze(definitions.map(({ tableName }) => tableName));

export function defineModels(database) {
  const models = Object.fromEntries(
    definitions.map((definition) => [definition.name, initModel(database, definition)]),
  );
  associate(models);
  return models;
}
