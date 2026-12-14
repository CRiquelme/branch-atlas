PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_branches` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`parent_id` text,
	`branch_kind` text DEFAULT 'main' NOT NULL,
	`name` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`parent_id`) REFERENCES `branches`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "branches_parent_not_self" CHECK("__new_branches"."parent_id" IS NULL OR "__new_branches"."parent_id" <> "__new_branches"."id"),
	CONSTRAINT "branches_kind_valid" CHECK("__new_branches"."branch_kind" IN ('main', 'secondary', 'experimental', 'discarded'))
);
--> statement-breakpoint
INSERT INTO `__new_branches`("id", "project_id", "parent_id", "branch_kind", "name", "description", "created_at") SELECT "id", "project_id", "parent_id", CASE WHEN "parent_id" IS NULL THEN 'main' ELSE 'secondary' END, "name", "description", "created_at" FROM `branches`;--> statement-breakpoint
DROP TABLE `branches`;--> statement-breakpoint
ALTER TABLE `__new_branches` RENAME TO `branches`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `branches_project_id_idx` ON `branches` (`project_id`);--> statement-breakpoint
CREATE INDEX `branches_parent_id_idx` ON `branches` (`parent_id`);