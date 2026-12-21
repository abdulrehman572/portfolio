import {sqliteTable,text,integer,index,check} from 'drizzle-orm/sqlite-core'
import {sql} from 'drizzle-orm'
export const access=sqliteTable("owner_lock",{id:integer("id").primaryKey(),subject:text("subject").notNull().unique()},t=>[check("single_owner",sql`${t.id}=1`)])
export const versions=sqliteTable("editions",{revision:integer("revision").primaryKey(),action:text("action").notNull().unique(),published:integer("published").notNull(),stamp:integer("stamp").notNull(),document:text("document").notNull()},t=>[check("flag",sql`${t.published} in (0,1)`),index("published_index").on(t.published,t.revision)])
export const mail=sqliteTable("inquiries",{id:text("id").primaryKey().notNull(),stamp:integer("stamp").notNull(),name:text("name").notNull(),email:text("email").notNull(),topic:text("topic").notNull(),message:text("message").notNull(),state:text("state").notNull().default('New')},t=>[index('received').on(t.stamp),check("states",sql`${t.state} in ('New','Read','Replied','Archived')`)])
export const throttle=sqliteTable('limits',{key:text('key').primaryKey().notNull(),n:integer('n').notNull(),expiry:integer('expiry').notNull()},t=>[index('expiration').on(t.expiry)])
