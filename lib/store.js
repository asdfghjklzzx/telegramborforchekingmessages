import { db } from 'sdk';
import { eq, and, sql } from 'sdk/db';
import { connections, messages } from '../schema.js';
import { TTL_SEC } from './util.js';

export const getConn = (id) =>
  db.select().from(connections).where(eq(connections.id, id)).get();

const where = (c, chat, id) =>
  and(eq(messages.connectionId, c), eq(messages.chatId, chat), eq(messages.messageId, id));

export const findMsg = (c, chat, id) =>
  db.select().from(messages).where(where(c, chat, id)).get();

export const deleteMsg = (c, chat, id) =>
  db.delete(messages).where(where(c, chat, id)).run();

export async function saveMsg(row) {
  await db.insert(messages).values(row).onConflictDoUpdate({
    target: [messages.connectionId, messages.chatId, messages.messageId],
    set: {
      chatTitle: row.chatTitle, fromId: row.fromId, fromName: row.fromName,
      text: row.text, type: row.type, fileId: row.fileId,
    },
  }).run();
}

export async function prune() {
  await db.delete(messages)
    .where(sql`${messages.created} < unixepoch() - ${TTL_SEC}`)
    .run();
}
