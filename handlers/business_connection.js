import { api, db } from 'sdk';
import { connections } from '../schema.js';

export default async function (c) {
  await db.insert(connections).values({
    id: c.id, userId: c.user.id, userChatId: c.user_chat_id, isEnabled: !!c.is_enabled,
  }).onConflictDoUpdate({
    target: connections.id,
    set: { userId: c.user.id, userChatId: c.user_chat_id, isEnabled: !!c.is_enabled },
  }).run();

  try {
    await api.sendMessage({
      chat_id: c.user_chat_id,
      text: c.is_enabled ? '✅ Бот подключён и следит за сообщениями.' : '⛔ Бот отключён.',
    });
  } catch (e) { console.warn('connection notice failed', e.description); }
}
