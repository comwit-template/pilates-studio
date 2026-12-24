CREATE TABLE `bookings` (
	`id` text PRIMARY KEY NOT NULL,
	`class_id` text NOT NULL,
	`member_id` text NOT NULL,
	`pass_id` text NOT NULL,
	`day` text NOT NULL,
	`starts_at` text NOT NULL,
	`minutes` integer NOT NULL,
	`lesson` text NOT NULL,
	`teacher` text NOT NULL,
	`status` text NOT NULL,
	`returned` integer DEFAULT false NOT NULL,
	`promoted_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`class_id`) REFERENCES `classes`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`member_id`) REFERENCES `members`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`pass_id`) REFERENCES `passes`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `bookings_member_time_uq` ON `bookings` (`member_id`,`starts_at`) WHERE "bookings"."status" <> 'cancelled';--> statement-breakpoint
CREATE INDEX `bookings_class_idx` ON `bookings` (`class_id`,`day`,`status`);--> statement-breakpoint
CREATE INDEX `bookings_day_idx` ON `bookings` (`day`,`starts_at`);--> statement-breakpoint
CREATE INDEX `bookings_member_idx` ON `bookings` (`member_id`,`starts_at`);--> statement-breakpoint
CREATE INDEX `bookings_pass_idx` ON `bookings` (`pass_id`);--> statement-breakpoint
CREATE TABLE `class_closures` (
	`class_id` text NOT NULL,
	`day` text NOT NULL,
	`reason` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL,
	PRIMARY KEY(`class_id`, `day`),
	FOREIGN KEY (`class_id`) REFERENCES `classes`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `class_closures_day_idx` ON `class_closures` (`day`);--> statement-breakpoint
CREATE TABLE `class_seats` (
	`class_id` text NOT NULL,
	`day` text NOT NULL,
	`seat` integer NOT NULL,
	`booking_id` text NOT NULL,
	PRIMARY KEY(`class_id`, `day`, `seat`),
	FOREIGN KEY (`class_id`) REFERENCES `classes`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`booking_id`) REFERENCES `bookings`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `class_seats_booking_uq` ON `class_seats` (`booking_id`);--> statement-breakpoint
CREATE INDEX `class_seats_day_idx` ON `class_seats` (`day`);--> statement-breakpoint
CREATE TABLE `classes` (
	`id` text PRIMARY KEY NOT NULL,
	`weekday` integer NOT NULL,
	`start` integer NOT NULL,
	`lesson_id` text NOT NULL,
	`teacher_id` text NOT NULL,
	`capacity` integer NOT NULL,
	`active` integer DEFAULT true NOT NULL,
	`seed_key` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`teacher_id`) REFERENCES `teachers`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `classes_seed_key_unique` ON `classes` (`seed_key`);--> statement-breakpoint
CREATE INDEX `classes_week_idx` ON `classes` (`active`,`weekday`,`start`);--> statement-breakpoint
CREATE INDEX `classes_teacher_idx` ON `classes` (`teacher_id`);--> statement-breakpoint
CREATE TABLE `members` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`phone` text NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `members_phone_uq` ON `members` (`phone`);--> statement-breakpoint
CREATE INDEX `members_name_idx` ON `members` (`name`,`id`);--> statement-breakpoint
CREATE TABLE `pass_uses` (
	`pass_id` text NOT NULL,
	`nth` integer NOT NULL,
	`booking_id` text NOT NULL,
	PRIMARY KEY(`pass_id`, `nth`),
	FOREIGN KEY (`pass_id`) REFERENCES `passes`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`booking_id`) REFERENCES `bookings`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `pass_uses_booking_uq` ON `pass_uses` (`booking_id`);--> statement-breakpoint
CREATE TABLE `passes` (
	`id` text PRIMARY KEY NOT NULL,
	`code` text NOT NULL,
	`member_id` text NOT NULL,
	`kind` text NOT NULL,
	`name` text NOT NULL,
	`count` integer NOT NULL,
	`price` integer NOT NULL,
	`days` integer NOT NULL,
	`status` text NOT NULL,
	`starts_on` text,
	`ends_on` text,
	`note` text DEFAULT '' NOT NULL,
	`consented_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`member_id`) REFERENCES `members`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `passes_code_uq` ON `passes` (`code`);--> statement-breakpoint
CREATE INDEX `passes_member_idx` ON `passes` (`member_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `passes_status_idx` ON `passes` (`status`,`created_at`);--> statement-breakpoint
CREATE TABLE `site_settings` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`content` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `site_settings_slug_uq` ON `site_settings` (`slug`);--> statement-breakpoint
CREATE TABLE `teachers` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`position` integer NOT NULL,
	`active` integer DEFAULT true NOT NULL,
	`content` text NOT NULL,
	`seed_key` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `teachers_seed_key_unique` ON `teachers` (`seed_key`);--> statement-breakpoint
CREATE UNIQUE INDEX `teachers_slug_uq` ON `teachers` (`slug`);--> statement-breakpoint
CREATE INDEX `teachers_position_idx` ON `teachers` (`active`,`position`,`id`);--> statement-breakpoint
CREATE TABLE `admin_auth__account` (
	`id` text PRIMARY KEY NOT NULL,
	`accountId` text NOT NULL,
	`providerId` text NOT NULL,
	`userId` text NOT NULL,
	`accessToken` text,
	`refreshToken` text,
	`idToken` text,
	`accessTokenExpiresAt` integer,
	`refreshTokenExpiresAt` integer,
	`scope` text,
	`password` text,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `admin_auth__user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `admin_auth_account_user_idx` ON `admin_auth__account` (`userId`);--> statement-breakpoint
CREATE UNIQUE INDEX `admin_auth_account_provider_uq` ON `admin_auth__account` (`providerId`,`accountId`);--> statement-breakpoint
CREATE TABLE `admin_auth__session` (
	`id` text PRIMARY KEY NOT NULL,
	`expiresAt` integer NOT NULL,
	`token` text NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	`ipAddress` text,
	`userAgent` text,
	`userId` text NOT NULL,
	`impersonatedBy` text,
	FOREIGN KEY (`userId`) REFERENCES `admin_auth__user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `admin_auth__session_token_unique` ON `admin_auth__session` (`token`);--> statement-breakpoint
CREATE INDEX `admin_auth_session_user_idx` ON `admin_auth__session` (`userId`);--> statement-breakpoint
CREATE INDEX `admin_auth_session_expiry_idx` ON `admin_auth__session` (`expiresAt`);--> statement-breakpoint
CREATE TABLE `admin_auth__user` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text,
	`email` text NOT NULL,
	`emailVerified` integer NOT NULL,
	`image` text,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	`role` text,
	`banned` integer DEFAULT false,
	`banReason` text,
	`banExpires` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `admin_auth__user_email_unique` ON `admin_auth__user` (`email`);--> statement-breakpoint
CREATE INDEX `admin_auth_user_created_idx` ON `admin_auth__user` (`createdAt`);--> statement-breakpoint
CREATE TABLE `admin_auth__verification` (
	`id` text PRIMARY KEY NOT NULL,
	`identifier` text NOT NULL,
	`value` text NOT NULL,
	`expiresAt` integer NOT NULL,
	`createdAt` integer,
	`updatedAt` integer
);
--> statement-breakpoint
CREATE INDEX `admin_auth_verification_identifier_idx` ON `admin_auth__verification` (`identifier`);