ALTER TABLE `tasks` ADD `git_branch` text;--> statement-breakpoint
ALTER TABLE `tasks` ADD `profile` text DEFAULT 'impl' NOT NULL;--> statement-breakpoint
ALTER TABLE `tasks` ADD `provider` text DEFAULT 'auto' NOT NULL;