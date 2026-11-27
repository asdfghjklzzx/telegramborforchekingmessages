import { table, integer, text, boolean, index, uniqueIndex, sql } from 'sdk/db';

// Бизнес-подключения: кто подключил бота и в какой чат слать уведомления
export const connections = table('connections', {
  id:         text('id').primaryKey(),
  userId:     integer('user_id').notNull(),
  userChatId: integer('user_chat_id').notNull(),
  isEnabled:  boolean('is_enabled').default(true),
});

// Кеш входящих сообщений (Telegram при удалении присылает только ID)
export const messages = table('messages', {
  id:           integer('id').primaryKey({ autoIncrement: true }),
  connectionId: text('connection_id').notNull(),
  chatId:       integer('chat_id').notNull(),
  messageId:    integer('message_id').notNull(),
  chatTitle:    text('chat_title'),
  fromId:       integer('from_id'),
  fromName:     text('from_name'),
  text:         text('text'),
  type:         text('type'),
  fileId:       text('file_id'),
  created:      integer('created_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
}, (t) => ({
  uniq:    uniqueIndex('uidx_msg').on(t.connectionId, t.chatId, t.messageId),
  created: index('idx_msg_created').on(t.created),
}));
