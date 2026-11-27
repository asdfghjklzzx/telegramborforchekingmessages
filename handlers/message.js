import { api } from 'sdk';

export default async function (message) {
  if (!message.text?.startsWith('/start')) return;
  await api.sendMessage({
    chat_id: message.chat.id,
    text: 'Привет! Подключите меня: Настройки → Telegram для бизнеса → Чат-боты. ' +
          'Я буду сообщать об удалённых и изменённых сообщениях в ваших чатах.',
  });
}
