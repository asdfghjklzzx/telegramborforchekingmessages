import { api } from 'sdk';
import { esc, cut, chatTitle, SEND_METHOD, NOTIFY_OWN, TTL_SEC } from '../lib/util.js';
import { getConn, findMsg, deleteMsg } from '../lib/store.js';

export default async function (d) {
  const conn = await getConn(d.business_connection_id);
  if (!conn) return;

  for (const id of d.message_ids) {
    const old = await findMsg(d.business_connection_id, d.chat.id, id);

    if (!old) {
      await api.sendMessage({
        chat_id: conn.userChatId,
        parse_mode: 'HTML',
        text: `🗑 Удалено сообщение #${id} в чате <b>${esc(chatTitle(d.chat))}</b>, но его нет в кеше ` +
              `(пришло до подключения бота или старше ${TTL_SEC / 86400} дн.).`,
      });
      continue;
    }

    await deleteMsg(d.business_connection_id, d.chat.id, id);
    if (!NOTIFY_OWN && old.fromId === conn.userId) continue;

    await api.sendMessage({
      chat_id: conn.userChatId,
      parse_mode: 'HTML',
      text:
        `🗑 <b>Сообщение удалено</b>\n` +
        `Чат: <b>${esc(old.chatTitle)}</b>\n` +
        `От: <b>${esc(old.fromName)}</b>\n\n` +
        (old.text ? esc(cut(old.text)) : `<i>(${old.type ? 'медиа: ' + old.type : 'без текста'})</i>`),
    });

    if (old.fileId && SEND_METHOD[old.type]) {
      try {
        await api[SEND_METHOD[old.type]]({ chat_id: conn.userChatId, [old.type]: old.fileId });
      } catch (e) { console.warn('media resend failed', e.description); }
    }
  }
}
