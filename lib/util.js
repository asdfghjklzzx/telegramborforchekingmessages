export const TTL_SEC = 60 * 60 * 24 * 14; // хранить сообщения 14 дней
export const NOTIFY_OWN = false;          // true — уведомлять и о ваших собственных сообщениях

export const MEDIA = ['photo', 'video', 'video_note', 'voice', 'audio', 'document', 'animation', 'sticker'];
export const SEND_METHOD = {
  photo: 'sendPhoto', video: 'sendVideo', video_note: 'sendVideoNote', voice: 'sendVoice',
  audio: 'sendAudio', document: 'sendDocument', animation: 'sendAnimation', sticker: 'sendSticker',
};

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const cut = (s) => (s && s.length > 1500 ? s.slice(0, 1500) + '…' : s || '');

export function chatTitle(c) {
  return c.title || [c.first_name, c.last_name].filter(Boolean).join(' ') || c.username || String(c.id);
}

// Сообщение Telegram -> строка для БД
export function pack(m) {
  const type = MEDIA.find((t) => m[t]) || null;
  let fileId = null;
  if (type) fileId = type === 'photo' ? m.photo[m.photo.length - 1].file_id : m[type].file_id;
  return {
    connectionId: m.business_connection_id,
    chatId: m.chat.id,
    messageId: m.message_id,
    chatTitle: chatTitle(m.chat),
    fromId: m.from?.id ?? null,
    fromName: m.from
      ? [m.from.first_name, m.from.last_name].filter(Boolean).join(' ') || m.from.username || String(m.from.id)
      : '?',
    text: m.text || m.caption || '',
    type,
    fileId,
  };
}
