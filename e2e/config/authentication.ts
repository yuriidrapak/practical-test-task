import { requireEnvironment } from './environment';

export type AccountRole = 'standard' | 'problem';

export function getCredentials(accountRole: AccountRole) {
  return {
    username: requireEnvironment(`${accountRole.toUpperCase()}_USERNAME`),
    password: requireEnvironment('SAUCE_PASSWORD'),
  };
}
