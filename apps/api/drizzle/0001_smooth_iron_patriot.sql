ALTER TABLE `tasks` ADD `roadmap_task_key` text;--> statement-breakpoint
ALTER TABLE `tasks` ADD `dependencies` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
CREATE INDEX `tasks_roadmap_task_key_idx` ON `tasks` (`roadmap_task_key`);