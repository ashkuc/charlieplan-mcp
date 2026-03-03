CREATE TABLE IF NOT EXISTS "board_configs" (
	"user_key" varchar(64) NOT NULL,
	"board_id" varchar NOT NULL,
	"config" jsonb NOT NULL,
	CONSTRAINT "board_configs_user_key_board_id_pk" PRIMARY KEY("user_key","board_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "items_metadata" (
	"user_key" varchar(64) NOT NULL,
	"planka_item_type" varchar(50) NOT NULL,
	"planka_item_id" varchar NOT NULL,
	"data" text NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "items_metadata_user_key_planka_item_type_planka_item_id_pk" PRIMARY KEY("user_key","planka_item_type","planka_item_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "oauth_clients" (
	"client_id" varchar PRIMARY KEY NOT NULL,
	"client_secret" varchar(64) NOT NULL,
	"client_name" varchar(255),
	"redirect_uris" jsonb NOT NULL,
	"grant_types" jsonb NOT NULL,
	"response_types" jsonb NOT NULL,
	"token_endpoint_auth_method" varchar(50) NOT NULL,
	"registered_at" timestamp DEFAULT now() NOT NULL
);
