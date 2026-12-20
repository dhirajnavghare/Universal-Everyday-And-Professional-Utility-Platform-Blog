CREATE TABLE `admin_sessions` (
	`id` varchar(64) NOT NULL,
	`admin_user_id` varchar(64) NOT NULL,
	`token_hash` varchar(64) NOT NULL,
	`csrf_token` varchar(64) NOT NULL,
	`user_agent` varchar(255),
	`expires_at` varchar(32) NOT NULL,
	`created_at` varchar(32) NOT NULL,
	CONSTRAINT `admin_sessions_id` PRIMARY KEY(`id`),
	CONSTRAINT `uq_admin_sessions_token_hash` UNIQUE(`token_hash`)
);
--> statement-breakpoint
CREATE TABLE `admin_users` (
	`id` varchar(64) NOT NULL,
	`email` varchar(191) NOT NULL,
	`name` varchar(120) NOT NULL,
	`password_hash` varchar(255) NOT NULL,
	`role` varchar(24) NOT NULL DEFAULT 'editor',
	`active` boolean NOT NULL DEFAULT true,
	`last_login_at` varchar(32),
	`created_at` varchar(32) NOT NULL,
	`updated_at` varchar(32) NOT NULL,
	CONSTRAINT `admin_users_id` PRIMARY KEY(`id`),
	CONSTRAINT `uq_admin_users_email` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `ai_generation_jobs` (
	`id` varchar(64) NOT NULL,
	`job_type` varchar(32) NOT NULL,
	`status` varchar(24) NOT NULL DEFAULT 'pending',
	`topic_id` varchar(64),
	`article_id` varchar(64),
	`section_heading` varchar(200),
	`payload_json` longtext NOT NULL,
	`dedupe_key` varchar(64) NOT NULL,
	`attempts` int NOT NULL DEFAULT 0,
	`max_attempts` int NOT NULL DEFAULT 3,
	`priority` int NOT NULL DEFAULT 50,
	`scheduled_for` varchar(32) NOT NULL,
	`locked_by` varchar(80),
	`locked_until` varchar(32),
	`last_error` text,
	`result_summary` text,
	`created_at` varchar(32) NOT NULL,
	`updated_at` varchar(32) NOT NULL,
	CONSTRAINT `ai_generation_jobs_id` PRIMARY KEY(`id`),
	CONSTRAINT `uq_ai_jobs_dedupe` UNIQUE(`dedupe_key`)
);
--> statement-breakpoint
CREATE TABLE `ai_generation_logs` (
	`id` varchar(64) NOT NULL,
	`job_id` varchar(64),
	`article_id` varchar(64),
	`provider` varchar(32) NOT NULL DEFAULT 'gemini',
	`model` varchar(80) NOT NULL,
	`purpose` varchar(64) NOT NULL,
	`prompt_tokens` int NOT NULL DEFAULT 0,
	`completion_tokens` int NOT NULL DEFAULT 0,
	`total_tokens` int NOT NULL DEFAULT 0,
	`estimated_cost_usd` double NOT NULL DEFAULT 0,
	`status` varchar(24) NOT NULL,
	`error_message` text,
	`duration_ms` int NOT NULL DEFAULT 0,
	`created_at` varchar(32) NOT NULL,
	CONSTRAINT `ai_generation_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `analytics_events` (
	`id` varchar(64) NOT NULL,
	`event_type` varchar(32) NOT NULL,
	`article_slug` varchar(140),
	`tool_slug` varchar(120),
	`category_slug` varchar(80),
	`search_query` varchar(200),
	`locale` varchar(8) NOT NULL DEFAULT 'en',
	`referrer_path` varchar(255),
	`consent_given` boolean NOT NULL DEFAULT false,
	`created_at` varchar(32) NOT NULL,
	CONSTRAINT `analytics_events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `article_categories` (
	`article_id` varchar(64) NOT NULL,
	`category_slug` varchar(80) NOT NULL,
	`is_primary` boolean NOT NULL DEFAULT false,
	CONSTRAINT `article_categories_article_id_category_slug_pk` PRIMARY KEY(`article_id`,`category_slug`)
);
--> statement-breakpoint
CREATE TABLE `article_revisions` (
	`id` varchar(64) NOT NULL,
	`article_id` varchar(64) NOT NULL,
	`version` int NOT NULL,
	`title` varchar(240) NOT NULL,
	`seo_title` varchar(240) NOT NULL,
	`meta_description` varchar(320) NOT NULL,
	`content_markdown` longtext NOT NULL,
	`change_summary` varchar(255) NOT NULL,
	`edited_by_id` varchar(64),
	`edited_by_name` varchar(120) NOT NULL,
	`created_at` varchar(32) NOT NULL,
	CONSTRAINT `article_revisions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `article_tag_links` (
	`article_id` varchar(64) NOT NULL,
	`tag_id` varchar(64) NOT NULL,
	CONSTRAINT `article_tag_links_article_id_tag_id_pk` PRIMARY KEY(`article_id`,`tag_id`)
);
--> statement-breakpoint
CREATE TABLE `article_tags` (
	`id` varchar(64) NOT NULL,
	`slug` varchar(80) NOT NULL,
	`name` varchar(100) NOT NULL,
	`created_at` varchar(32) NOT NULL,
	CONSTRAINT `article_tags_id` PRIMARY KEY(`id`),
	CONSTRAINT `uq_article_tags_slug` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `article_tools` (
	`article_id` varchar(64) NOT NULL,
	`tool_slug` varchar(120) NOT NULL,
	`is_primary` boolean NOT NULL DEFAULT false,
	`created_at` varchar(32) NOT NULL,
	CONSTRAINT `article_tools_article_id_tool_slug_pk` PRIMARY KEY(`article_id`,`tool_slug`)
);
--> statement-breakpoint
CREATE TABLE `articles` (
	`id` varchar(64) NOT NULL,
	`slug` varchar(140) NOT NULL,
	`route_prefix` varchar(32) NOT NULL DEFAULT 'guides',
	`title` varchar(240) NOT NULL,
	`seo_title` varchar(240) NOT NULL,
	`meta_description` varchar(320) NOT NULL,
	`excerpt` text NOT NULL,
	`content_markdown` longtext NOT NULL,
	`status` varchar(24) NOT NULL DEFAULT 'DRAFT',
	`locale` varchar(8) NOT NULL DEFAULT 'en',
	`category_slug` varchar(80) NOT NULL,
	`cluster_id` varchar(64),
	`topic_id` varchar(64),
	`primary_tool_slug` varchar(120),
	`faqs_json` text NOT NULL,
	`further_reading_json` text NOT NULL,
	`calculation_checks_json` text NOT NULL,
	`code_checks_json` text NOT NULL,
	`reading_time_minutes` int NOT NULL DEFAULT 4,
	`word_count` int NOT NULL DEFAULT 0,
	`provenance_type` varchar(40) NOT NULL DEFAULT 'original_first_party',
	`provenance_notes` text,
	`generation_model` varchar(80),
	`is_high_impact` boolean NOT NULL DEFAULT false,
	`quality_score` double,
	`quality_report_json` longtext,
	`originality_score` double,
	`requires_human_review` boolean NOT NULL DEFAULT true,
	`approved_by_id` varchar(64),
	`approved_by_name` varchar(120),
	`approved_at` varchar(32),
	`published_at` varchar(32),
	`last_verified_at` varchar(32),
	`current_version` int NOT NULL DEFAULT 1,
	`author_name` varchar(120) NOT NULL DEFAULT 'Dhiraj Navghare',
	`created_at` varchar(32) NOT NULL,
	`updated_at` varchar(32) NOT NULL,
	CONSTRAINT `articles_id` PRIMARY KEY(`id`),
	CONSTRAINT `uq_articles_slug` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `asset_licences` (
	`id` varchar(64) NOT NULL,
	`asset_name` varchar(180) NOT NULL,
	`asset_type` varchar(32) NOT NULL,
	`source_type` varchar(32) NOT NULL,
	`source_url` varchar(500),
	`author_or_vendor` varchar(160) NOT NULL,
	`licence_name` varchar(120) NOT NULL,
	`licence_url` varchar(500),
	`attribution_required` boolean NOT NULL DEFAULT false,
	`attribution_text` text,
	`used_in_path` varchar(255),
	`verified_at` varchar(32) NOT NULL,
	`notes` text,
	`created_at` varchar(32) NOT NULL,
	CONSTRAINT `asset_licences_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `content_categories` (
	`id` varchar(64) NOT NULL,
	`slug` varchar(80) NOT NULL,
	`name` varchar(140) NOT NULL,
	`route_prefix` varchar(32) NOT NULL,
	`short_description` text NOT NULL,
	`description` text NOT NULL,
	`locale` varchar(8) NOT NULL DEFAULT 'en',
	`requires_extra_review` boolean NOT NULL DEFAULT false,
	`sort_order` int NOT NULL DEFAULT 0,
	`created_at` varchar(32) NOT NULL,
	CONSTRAINT `content_categories_id` PRIMARY KEY(`id`),
	CONSTRAINT `uq_content_categories_slug` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `content_update_history` (
	`id` varchar(64) NOT NULL,
	`article_id` varchar(64) NOT NULL,
	`action` varchar(64) NOT NULL,
	`summary` text NOT NULL,
	`actor_id` varchar(64),
	`actor_name` varchar(120) NOT NULL,
	`created_at` varchar(32) NOT NULL,
	CONSTRAINT `content_update_history_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `editorial_reviews` (
	`id` varchar(64) NOT NULL,
	`article_id` varchar(64) NOT NULL,
	`reviewer_id` varchar(64),
	`reviewer_name` varchar(120) NOT NULL,
	`decision` varchar(32) NOT NULL,
	`notes` text NOT NULL,
	`originality_score` double,
	`quality_score` double,
	`checks_snapshot_json` longtext,
	`created_at` varchar(32) NOT NULL,
	CONSTRAINT `editorial_reviews_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `internal_links` (
	`id` varchar(64) NOT NULL,
	`source_article_id` varchar(64) NOT NULL,
	`target_type` varchar(24) NOT NULL,
	`target_url` varchar(500) NOT NULL,
	`anchor_text` varchar(200) NOT NULL,
	`status` varchar(24) NOT NULL DEFAULT 'unchecked',
	`last_checked_at` varchar(32),
	`http_status` int,
	`notes` text,
	`created_at` varchar(32) NOT NULL,
	CONSTRAINT `internal_links_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `publication_schedule` (
	`id` varchar(64) NOT NULL,
	`article_id` varchar(64) NOT NULL,
	`publish_at` varchar(32) NOT NULL,
	`status` varchar(24) NOT NULL DEFAULT 'scheduled',
	`scheduled_by_id` varchar(64),
	`scheduled_by_name` varchar(120) NOT NULL,
	`created_at` varchar(32) NOT NULL,
	`updated_at` varchar(32) NOT NULL,
	CONSTRAINT `publication_schedule_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `system_settings` (
	`key` varchar(100) NOT NULL,
	`value` text NOT NULL,
	`description` text NOT NULL,
	`updated_by` varchar(120),
	`updated_at` varchar(32) NOT NULL,
	CONSTRAINT `system_settings_key` PRIMARY KEY(`key`)
);
--> statement-breakpoint
CREATE TABLE `tool_categories` (
	`slug` varchar(64) NOT NULL,
	`name` varchar(160) NOT NULL,
	`short_name` varchar(80) NOT NULL,
	`description` text NOT NULL,
	`url` varchar(255) NOT NULL,
	`sort_order` int NOT NULL DEFAULT 0,
	CONSTRAINT `tool_categories_slug` PRIMARY KEY(`slug`)
);
--> statement-breakpoint
CREATE TABLE `tools` (
	`id` varchar(64) NOT NULL,
	`slug` varchar(120) NOT NULL,
	`name` varchar(180) NOT NULL,
	`url` varchar(255) NOT NULL,
	`category_slug` varchar(64) NOT NULL,
	`secondary_categories_json` text NOT NULL,
	`description` text NOT NULL,
	`main_functionality` text NOT NULL,
	`inputs_outputs_json` text NOT NULL,
	`keywords_json` text NOT NULL,
	`related_slugs_json` text NOT NULL,
	`supported_languages_json` text NOT NULL,
	`educational_topics_json` text NOT NULL,
	`privacy_note` text,
	`disclaimer` text,
	`availability_status` varchar(24) NOT NULL DEFAULT 'active',
	`last_verified_at` varchar(32) NOT NULL,
	`source_method` varchar(24) NOT NULL DEFAULT 'snapshot',
	`updated_at` varchar(32) NOT NULL,
	CONSTRAINT `tools_id` PRIMARY KEY(`id`),
	CONSTRAINT `uq_tools_slug` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `topic_clusters` (
	`id` varchar(64) NOT NULL,
	`slug` varchar(120) NOT NULL,
	`title` varchar(200) NOT NULL,
	`description` text NOT NULL,
	`category_slug` varchar(80) NOT NULL,
	`primary_tool_slug` varchar(120),
	`pillar_article_slug` varchar(140),
	`locale` varchar(8) NOT NULL DEFAULT 'en',
	`created_at` varchar(32) NOT NULL,
	`updated_at` varchar(32) NOT NULL,
	CONSTRAINT `topic_clusters_id` PRIMARY KEY(`id`),
	CONSTRAINT `uq_topic_clusters_slug` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `topics` (
	`id` varchar(64) NOT NULL,
	`slug` varchar(140) NOT NULL,
	`title` varchar(240) NOT NULL,
	`angle` varchar(160) NOT NULL,
	`target_question` text NOT NULL,
	`category_slug` varchar(80) NOT NULL,
	`cluster_id` varchar(64),
	`tool_slugs_json` text NOT NULL,
	`locale` varchar(8) NOT NULL DEFAULT 'en',
	`priority` int NOT NULL DEFAULT 50,
	`status` varchar(24) NOT NULL DEFAULT 'idea',
	`rationale` text NOT NULL,
	`dedupe_key` varchar(64) NOT NULL,
	`is_high_impact` boolean NOT NULL DEFAULT false,
	`admin_notes` text,
	`created_at` varchar(32) NOT NULL,
	`updated_at` varchar(32) NOT NULL,
	CONSTRAINT `topics_id` PRIMARY KEY(`id`),
	CONSTRAINT `uq_topics_slug` UNIQUE(`slug`),
	CONSTRAINT `uq_topics_dedupe_key` UNIQUE(`dedupe_key`)
);
--> statement-breakpoint
ALTER TABLE `admin_sessions` ADD CONSTRAINT `admin_sessions_admin_user_id_admin_users_id_fk` FOREIGN KEY (`admin_user_id`) REFERENCES `admin_users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `article_categories` ADD CONSTRAINT `article_categories_article_id_articles_id_fk` FOREIGN KEY (`article_id`) REFERENCES `articles`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `article_revisions` ADD CONSTRAINT `article_revisions_article_id_articles_id_fk` FOREIGN KEY (`article_id`) REFERENCES `articles`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `article_tag_links` ADD CONSTRAINT `article_tag_links_article_id_articles_id_fk` FOREIGN KEY (`article_id`) REFERENCES `articles`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `article_tag_links` ADD CONSTRAINT `article_tag_links_tag_id_article_tags_id_fk` FOREIGN KEY (`tag_id`) REFERENCES `article_tags`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `article_tools` ADD CONSTRAINT `article_tools_article_id_articles_id_fk` FOREIGN KEY (`article_id`) REFERENCES `articles`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `articles` ADD CONSTRAINT `articles_cluster_id_topic_clusters_id_fk` FOREIGN KEY (`cluster_id`) REFERENCES `topic_clusters`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `articles` ADD CONSTRAINT `articles_topic_id_topics_id_fk` FOREIGN KEY (`topic_id`) REFERENCES `topics`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `content_update_history` ADD CONSTRAINT `content_update_history_article_id_articles_id_fk` FOREIGN KEY (`article_id`) REFERENCES `articles`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `editorial_reviews` ADD CONSTRAINT `editorial_reviews_article_id_articles_id_fk` FOREIGN KEY (`article_id`) REFERENCES `articles`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `internal_links` ADD CONSTRAINT `internal_links_source_article_id_articles_id_fk` FOREIGN KEY (`source_article_id`) REFERENCES `articles`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `publication_schedule` ADD CONSTRAINT `publication_schedule_article_id_articles_id_fk` FOREIGN KEY (`article_id`) REFERENCES `articles`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `tools` ADD CONSTRAINT `tools_category_slug_tool_categories_slug_fk` FOREIGN KEY (`category_slug`) REFERENCES `tool_categories`(`slug`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `topics` ADD CONSTRAINT `topics_cluster_id_topic_clusters_id_fk` FOREIGN KEY (`cluster_id`) REFERENCES `topic_clusters`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `idx_admin_sessions_user` ON `admin_sessions` (`admin_user_id`);--> statement-breakpoint
CREATE INDEX `idx_ai_jobs_status_sched` ON `ai_generation_jobs` (`status`,`scheduled_for`);--> statement-breakpoint
CREATE INDEX `idx_ai_logs_created` ON `ai_generation_logs` (`created_at`);--> statement-breakpoint
CREATE INDEX `idx_analytics_type_created` ON `analytics_events` (`event_type`,`created_at`);--> statement-breakpoint
CREATE INDEX `idx_analytics_article` ON `analytics_events` (`article_slug`);--> statement-breakpoint
CREATE INDEX `idx_article_revisions_article` ON `article_revisions` (`article_id`);--> statement-breakpoint
CREATE INDEX `idx_articles_status` ON `articles` (`status`);--> statement-breakpoint
CREATE INDEX `idx_articles_category` ON `articles` (`category_slug`);--> statement-breakpoint
CREATE INDEX `idx_articles_locale` ON `articles` (`locale`);--> statement-breakpoint
CREATE INDEX `idx_articles_prefix` ON `articles` (`route_prefix`);--> statement-breakpoint
CREATE INDEX `idx_content_history_article` ON `content_update_history` (`article_id`);--> statement-breakpoint
CREATE INDEX `idx_editorial_reviews_article` ON `editorial_reviews` (`article_id`);--> statement-breakpoint
CREATE INDEX `idx_internal_links_source` ON `internal_links` (`source_article_id`);--> statement-breakpoint
CREATE INDEX `idx_pub_schedule_status_at` ON `publication_schedule` (`status`,`publish_at`);--> statement-breakpoint
CREATE INDEX `idx_tools_category` ON `tools` (`category_slug`);--> statement-breakpoint
CREATE INDEX `idx_tools_status` ON `tools` (`availability_status`);--> statement-breakpoint
CREATE INDEX `idx_topics_status` ON `topics` (`status`);