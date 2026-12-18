import {sqliteTable, text, integer, index} from 'drizzle-orm/sqlite-core';
export const chats = sqliteTable('chats',{
 id:text('id').primaryKey(), owner:text('owner').notNull(), channel:text('channel').notNull(),
 updated:integer('updated').notNull(), data:text('data').notNull()
},t=>[index('owner_updated').on(t.owner,t.updated)]);
export const events = sqliteTable('events',{id:text('id').primaryKey(),chat:text('chat').notNull(),reply:text('reply').notNull()});
export const orders = sqliteTable('orders',{code:text('code').primaryKey(),owner:text('owner').notNull(),data:text('data').notNull()});
