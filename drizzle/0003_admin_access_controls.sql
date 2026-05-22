ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','sub_admin') NOT NULL DEFAULT 'user';
--> statement-breakpoint
CREATE TABLE `admin_master_credentials` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(320) NOT NULL,
	`password_hash` text NOT NULL,
	`recovery_key_hash` text NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `admin_master_credentials_id` PRIMARY KEY(`id`),
	CONSTRAINT `admin_master_credentials_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `sub_admin_accounts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`full_name` varchar(255) NOT NULL,
	`email` varchar(320) NOT NULL,
	`password_hash` text NOT NULL,
	`status` enum('active','disabled') NOT NULL DEFAULT 'active',
	`created_by` varchar(320) NOT NULL,
	`last_signed_in` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `sub_admin_accounts_id` PRIMARY KEY(`id`),
	CONSTRAINT `sub_admin_accounts_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `admin_activity_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`actor_email` varchar(320) NOT NULL,
	`actor_role` enum('admin','sub_admin') NOT NULL,
	`action` varchar(255) NOT NULL,
	`details` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `admin_activity_logs_id` PRIMARY KEY(`id`)
);
