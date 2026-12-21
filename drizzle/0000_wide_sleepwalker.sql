CREATE TABLE `owner_lock` (
	`id` integer PRIMARY KEY NOT NULL,
	`subject` text NOT NULL,
	CONSTRAINT "single_owner" CHECK("owner_lock"."id"=1)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `owner_lock_subject_unique` ON `owner_lock` (`subject`);--> statement-breakpoint
CREATE TABLE `inquiries` (
	`id` text PRIMARY KEY NOT NULL,
	`stamp` integer NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`topic` text NOT NULL,
	`message` text NOT NULL,
	`state` text DEFAULT 'New' NOT NULL,
	CONSTRAINT "states" CHECK("inquiries"."state" in ('New','Read','Replied','Archived'))
);
--> statement-breakpoint
CREATE INDEX `received` ON `inquiries` (`stamp`);--> statement-breakpoint
CREATE TABLE `limits` (
	`key` text PRIMARY KEY NOT NULL,
	`n` integer NOT NULL,
	`expiry` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `expiration` ON `limits` (`expiry`);--> statement-breakpoint
CREATE TABLE `editions` (
	`revision` integer PRIMARY KEY NOT NULL,
	`action` text NOT NULL,
	`published` integer NOT NULL,
	`stamp` integer NOT NULL,
	`document` text NOT NULL,
	CONSTRAINT "flag" CHECK("editions"."published" in (0,1))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `editions_action_unique` ON `editions` (`action`);--> statement-breakpoint
CREATE INDEX `published_index` ON `editions` (`published`,`revision`);