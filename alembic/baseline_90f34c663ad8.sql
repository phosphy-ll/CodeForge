-- PostgreSQL baseline at revision 90f34c663ad8.
-- Frozen from application metadata. Do not regenerate for later revisions.

CREATE TABLE users (
	id SERIAL NOT NULL,
	email VARCHAR(255) NOT NULL,
	username VARCHAR(50) NOT NULL,
	avatar_url VARCHAR(500),
	bio VARCHAR(300),
	hashed_password VARCHAR(255) NOT NULL,
	is_email_verified BOOLEAN NOT NULL,
	email_verification_code VARCHAR(10),
	email_verification_expires_at TIMESTAMP WITH TIME ZONE,
	role VARCHAR(20) NOT NULL,
	subscription_tier VARCHAR(20) NOT NULL,
	rank VARCHAR(30) NOT NULL,
	hardcore_enabled BOOLEAN NOT NULL,
	is_active BOOLEAN NOT NULL,
	rating INTEGER NOT NULL,
	theme VARCHAR(20) NOT NULL,
	pressure_level VARCHAR(20) NOT NULL,
	ai_strictness VARCHAR(20) NOT NULL,
	daily_reminder_enabled BOOLEAN NOT NULL,
	streak_warning_enabled BOOLEAN NOT NULL,
	inactivity_alert_enabled BOOLEAN NOT NULL,
	weekly_freezes_total INTEGER NOT NULL,
	weekly_freezes_used INTEGER NOT NULL,
	timezone VARCHAR(64) NOT NULL,
	daily_reminder_hour INTEGER NOT NULL,
	streak_warning_hour INTEGER NOT NULL,
	password_version INTEGER NOT NULL,
	subscription_expires_at TIMESTAMP WITH TIME ZONE,
	polar_subscription_id VARCHAR,
	polar_subscription_cancel_at_period_end BOOLEAN NOT NULL,
	polar_subscription_current_period_end TIMESTAMP WITH TIME ZONE,
	beta_tester BOOLEAN NOT NULL,
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
	PRIMARY KEY (id)
);

CREATE UNIQUE INDEX ix_users_username ON users (username);

CREATE INDEX ix_users_id ON users (id);

CREATE UNIQUE INDEX ix_users_email ON users (email);

CREATE TABLE achievements (
	id SERIAL NOT NULL,
	key VARCHAR(100) NOT NULL,
	title VARCHAR(100) NOT NULL,
	description TEXT NOT NULL,
	category VARCHAR(50) NOT NULL,
	requirement_type VARCHAR(50) NOT NULL,
	requirement_value INTEGER NOT NULL,
	icon VARCHAR(255),
	is_active BOOLEAN NOT NULL,
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
	PRIMARY KEY (id)
);

CREATE UNIQUE INDEX ix_achievements_key ON achievements (key);

CREATE INDEX ix_achievements_id ON achievements (id);

CREATE TABLE subscription_plans (
	id SERIAL NOT NULL,
	tier VARCHAR(20) NOT NULL,
	price_usd NUMERIC(10, 2) NOT NULL,
	discount_percent INTEGER NOT NULL,
	is_active BOOLEAN NOT NULL,
	features_json JSON NOT NULL,
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
	PRIMARY KEY (id)
);

CREATE UNIQUE INDEX ix_subscription_plans_tier ON subscription_plans (tier);

CREATE INDEX ix_subscription_plans_id ON subscription_plans (id);

CREATE TABLE goals (
	id SERIAL NOT NULL,
	user_id INTEGER NOT NULL,
	title VARCHAR(100) NOT NULL,
	description TEXT,
	language VARCHAR(30) NOT NULL,
	goal_type VARCHAR(50) NOT NULL,
	declared_level VARCHAR(30) NOT NULL,
	detected_level VARCHAR(30),
	effective_level VARCHAR(30),
	learning_style VARCHAR(30) NOT NULL,
	accountability_mode VARCHAR(20) NOT NULL,
	target_months INTEGER NOT NULL,
	optimal_months INTEGER,
	status VARCHAR(20) NOT NULL,
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
	PRIMARY KEY (id),
	FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX ix_goals_id ON goals (id);

CREATE TABLE user_achievements (
	id SERIAL NOT NULL,
	user_id INTEGER NOT NULL,
	achievement_id INTEGER NOT NULL,
	progress_value INTEGER NOT NULL,
	is_completed BOOLEAN NOT NULL,
	unlocked_at TIMESTAMP WITH TIME ZONE,
	PRIMARY KEY (id),
	FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE,
	FOREIGN KEY(achievement_id) REFERENCES achievements (id) ON DELETE CASCADE
);

CREATE INDEX ix_user_achievements_id ON user_achievements (id);

CREATE TABLE leaderboard_entries (
	id SERIAL NOT NULL,
	user_id INTEGER NOT NULL,
	period_type VARCHAR(20) NOT NULL,
	period_start DATE NOT NULL,
	period_end DATE NOT NULL,
	score_points INTEGER NOT NULL,
	verified_tasks INTEGER NOT NULL,
	rank INTEGER,
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
	PRIMARY KEY (id),
	FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX ix_leaderboard_entries_id ON leaderboard_entries (id);

CREATE TABLE audit_logs (
	id SERIAL NOT NULL,
	user_id INTEGER,
	action VARCHAR(100) NOT NULL,
	target_type VARCHAR(50),
	target_id INTEGER,
	status VARCHAR(20) NOT NULL,
	ip_address VARCHAR(64),
	details TEXT,
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
	PRIMARY KEY (id),
	FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE SET NULL
);

CREATE INDEX ix_audit_logs_action ON audit_logs (action);

CREATE INDEX ix_audit_logs_user_id ON audit_logs (user_id);

CREATE INDEX ix_audit_logs_id ON audit_logs (id);

CREATE TABLE user_sessions (
	id SERIAL NOT NULL,
	user_id INTEGER NOT NULL,
	session_token VARCHAR(255) NOT NULL,
	refresh_token_version INTEGER NOT NULL,
	user_agent VARCHAR(500),
	ip_address VARCHAR(64),
	is_active BOOLEAN NOT NULL,
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
	last_used_at TIMESTAMP WITH TIME ZONE,
	PRIMARY KEY (id),
	FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX ix_user_sessions_id ON user_sessions (id);

CREATE UNIQUE INDEX ix_user_sessions_session_token ON user_sessions (session_token);

CREATE INDEX ix_user_sessions_user_id ON user_sessions (user_id);

CREATE TABLE user_streaks (
	id SERIAL NOT NULL,
	user_id INTEGER NOT NULL,
	current_streak INTEGER NOT NULL,
	best_streak INTEGER NOT NULL,
	today_verified_points INTEGER NOT NULL,
	last_streak_date DATE,
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
	PRIMARY KEY (id),
	UNIQUE (user_id),
	FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE streak_logs (
	id SERIAL NOT NULL,
	user_id INTEGER NOT NULL,
	date DATE NOT NULL,
	earned_points INTEGER NOT NULL,
	streak_days_added INTEGER NOT NULL,
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
	PRIMARY KEY (id),
	FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE user_skills (
	id SERIAL NOT NULL,
	user_id INTEGER NOT NULL,
	skill_name VARCHAR(100) NOT NULL,
	weakness_score FLOAT NOT NULL,
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
	PRIMARY KEY (id),
	FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE notifications (
	id SERIAL NOT NULL,
	user_id INTEGER NOT NULL,
	type VARCHAR(50) NOT NULL,
	title VARCHAR(160) NOT NULL,
	message TEXT NOT NULL,
	action_url VARCHAR(500),
	is_read BOOLEAN NOT NULL,
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
	PRIMARY KEY (id),
	FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX ix_notifications_type ON notifications (type);

CREATE INDEX ix_notifications_user_id ON notifications (user_id);

CREATE INDEX ix_notifications_id ON notifications (id);

CREATE TABLE analytics_events (
	id SERIAL NOT NULL,
	user_id INTEGER,
	session_id VARCHAR(100),
	event_name VARCHAR(80) NOT NULL,
	path VARCHAR(500),
	metadata_json JSON,
	ip_address VARCHAR(80),
	user_agent VARCHAR(500),
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
	PRIMARY KEY (id),
	FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE SET NULL
);

CREATE INDEX ix_analytics_events_event_name ON analytics_events (event_name);

CREATE INDEX ix_analytics_events_created_at ON analytics_events (created_at);

CREATE INDEX ix_analytics_events_user_id ON analytics_events (user_id);

CREATE INDEX ix_analytics_events_id ON analytics_events (id);

CREATE INDEX ix_analytics_events_session_id ON analytics_events (session_id);

CREATE TABLE milestones (
	id SERIAL NOT NULL,
	goal_id INTEGER NOT NULL,
	title VARCHAR(100) NOT NULL,
	"order" INTEGER NOT NULL,
	status VARCHAR(20) NOT NULL,
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
	PRIMARY KEY (id),
	FOREIGN KEY(goal_id) REFERENCES goals (id) ON DELETE CASCADE
);

CREATE INDEX ix_milestones_id ON milestones (id);

CREATE TABLE daily_plans (
	id SERIAL NOT NULL,
	user_id INTEGER NOT NULL,
	goal_id INTEGER NOT NULL,
	plan_date DATE NOT NULL,
	source VARCHAR(20) NOT NULL,
	replace_used_count INTEGER NOT NULL,
	regenerate_used BOOLEAN NOT NULL,
	is_locked BOOLEAN NOT NULL,
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
	PRIMARY KEY (id),
	FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE,
	FOREIGN KEY(goal_id) REFERENCES goals (id) ON DELETE CASCADE
);

CREATE INDEX ix_daily_plans_id ON daily_plans (id);

CREATE TABLE exam_attempts (
	id SERIAL NOT NULL,
	user_id INTEGER NOT NULL,
	goal_id INTEGER,
	attempt_type VARCHAR(20) NOT NULL,
	skill_name VARCHAR(200) NOT NULL,
	content_text TEXT,
	content_code TEXT,
	score INTEGER,
	earned_points INTEGER NOT NULL,
	max_points INTEGER NOT NULL,
	status VARCHAR(40) NOT NULL,
	feedback TEXT,
	suspicion_score INTEGER,
	followup_question TEXT,
	affects_streak BOOLEAN NOT NULL,
	manual_review_requested BOOLEAN NOT NULL,
	reviewed_at TIMESTAMP WITH TIME ZONE,
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
	PRIMARY KEY (id),
	FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE,
	FOREIGN KEY(goal_id) REFERENCES goals (id) ON DELETE SET NULL
);

CREATE TABLE tasks (
	id SERIAL NOT NULL,
	milestone_id INTEGER NOT NULL,
	title VARCHAR(100) NOT NULL,
	description TEXT,
	task_type VARCHAR(20) NOT NULL,
	verification_type VARCHAR(20) NOT NULL,
	skill_tag VARCHAR(80),
	max_attempts INTEGER NOT NULL,
	required_score INTEGER NOT NULL,
	reward_points INTEGER NOT NULL,
	status VARCHAR(20) NOT NULL,
	is_required BOOLEAN NOT NULL,
	unlock_condition_text VARCHAR(255),
	difficulty INTEGER,
	estimated_minutes INTEGER,
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
	PRIMARY KEY (id),
	FOREIGN KEY(milestone_id) REFERENCES milestones (id) ON DELETE CASCADE
);

CREATE INDEX ix_tasks_id ON tasks (id);

CREATE INDEX ix_tasks_skill_tag ON tasks (skill_tag);

CREATE TABLE task_submissions (
	id SERIAL NOT NULL,
	task_id INTEGER NOT NULL,
	user_id INTEGER NOT NULL,
	attempt_number INTEGER NOT NULL,
	content_text TEXT,
	content_code TEXT,
	content_link VARCHAR(500),
	score INTEGER,
	earned_points INTEGER NOT NULL,
	status VARCHAR(30) NOT NULL,
	reviewer_type VARCHAR(20),
	feedback TEXT,
	why_not_verified TEXT,
	improvement_steps TEXT,
	suspicion_score INTEGER,
	followup_question TEXT,
	followup_answer TEXT,
	reviewed_at TIMESTAMP WITH TIME ZONE,
	manual_review_requested BOOLEAN NOT NULL,
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
	PRIMARY KEY (id),
	FOREIGN KEY(task_id) REFERENCES tasks (id) ON DELETE CASCADE,
	FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX ix_task_submissions_id ON task_submissions (id);

CREATE TABLE daily_plan_tasks (
	id SERIAL NOT NULL,
	daily_plan_id INTEGER NOT NULL,
	task_id INTEGER NOT NULL,
	"order" INTEGER NOT NULL,
	is_required BOOLEAN NOT NULL,
	PRIMARY KEY (id),
	FOREIGN KEY(daily_plan_id) REFERENCES daily_plans (id) ON DELETE CASCADE,
	FOREIGN KEY(task_id) REFERENCES tasks (id) ON DELETE CASCADE
);

CREATE INDEX ix_daily_plan_tasks_id ON daily_plan_tasks (id);

CREATE TABLE practice_attempts (
	id SERIAL NOT NULL,
	user_id INTEGER NOT NULL,
	task_id INTEGER NOT NULL,
	task_title_snapshot TEXT NOT NULL,
	content_text TEXT,
	content_code TEXT,
	score INTEGER NOT NULL,
	feedback TEXT,
	suspicion_score INTEGER NOT NULL,
	followup_question TEXT,
	potential_reward_points INTEGER NOT NULL,
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
	PRIMARY KEY (id),
	FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE,
	FOREIGN KEY(task_id) REFERENCES tasks (id) ON DELETE CASCADE
);

CREATE INDEX ix_practice_attempts_task_id ON practice_attempts (task_id);

CREATE INDEX ix_practice_attempts_user_id ON practice_attempts (user_id);

CREATE INDEX ix_practice_attempts_id ON practice_attempts (id);
