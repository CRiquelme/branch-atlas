CREATE TABLE `branches` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`parent_id` text,
	`name` text NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`parent_id`) REFERENCES `branches`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "branches_parent_not_self" CHECK("branches"."parent_id" IS NULL OR "branches"."parent_id" <> "branches"."id")
);
--> statement-breakpoint
CREATE INDEX `branches_project_id_idx` ON `branches` (`project_id`);--> statement-breakpoint
CREATE INDEX `branches_parent_id_idx` ON `branches` (`parent_id`);--> statement-breakpoint
CREATE TABLE `projects` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `tasks` (
	`id` text PRIMARY KEY NOT NULL,
	`branch_id` text NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`status` text DEFAULT 'pending' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`branch_id`) REFERENCES `branches`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "tasks_status_valid" CHECK("tasks"."status" IN ('pending', 'working', 'blocked', 'in_review', 'completed', 'discarded'))
);
--> statement-breakpoint
CREATE INDEX `tasks_branch_id_idx` ON `tasks` (`branch_id`);--> statement-breakpoint
CREATE INDEX `tasks_status_idx` ON `tasks` (`status`);