import type { Tables } from '../lib/sql';

/** Fictional database used by the SQL exercises. Values are lab data only. */
export const DB: Tables = {
  users: [
    { id: 1, username: 'admin', password: 'N0tGuessable!', role: 'admin', note: 'FLAG{sqli_auth_bypass}' },
    { id: 2, username: 'sato', password: 'sato123', role: 'user', note: '一般社員' },
    { id: 3, username: 'suzuki', password: 'suzuki123', role: 'user', note: '一般社員' },
  ],
  members: [
    { id: 1, name: 'sato', secret: 'FLAG{blind_sqli_time_based}' },
    { id: 2, name: 'suzuki', secret: 'dummy-0001' },
    { id: 3, name: 'tanaka', secret: 'dummy-0002' },
  ],
};
