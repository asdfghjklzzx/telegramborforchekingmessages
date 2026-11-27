import { pack } from '../lib/util.js';
import { saveMsg, prune } from '../lib/store.js';

export default async function (m) {
  await saveMsg(pack(m));
  if (Math.random() < 0.02) await prune(); // изредка чистим старьё
}
