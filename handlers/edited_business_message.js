import { api } from 'sdk';
import { pack, esc, cut, NOTIFY_OWN } from '../lib/util.js';
import { getConn, findMsg, saveMsg } from '../lib/store.js';

export default async function (m) {
  const now = pack(m);
  const old = await findMsg(now.connectionId, now.chatId, now.messageId);
  await saveMsg(now);

  const conn = await getConn(now.connectionId);
  if (!conn) return;
  if (!NOTIFY_OWN && now.fromId === conn.userId) return;
  if (old && old.text === now.text) return; // изменился не текст (например, медиа)

  await api.sendMessage({
    chat_id: conn.userChatId,
    parse_mode: 'HTML',
    text:
      `✏️ <b>Сообщение изменено</b>\n` +
      `Чат: <b>${esc(now.chatTitle)}</b>\n` +
      `От: <b>${esc(now.fromName)}</b>\n\n` +
      `<b>Было:</b>\n${esc(old ? cut(old.text) : '(не сохранено)')}\n\n` +
      `<b>Стало:</b>\n${esc(cut(now.text))}`,
  });
}
