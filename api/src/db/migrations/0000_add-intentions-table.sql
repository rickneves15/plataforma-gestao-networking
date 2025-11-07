CREATE TYPE "public"."intentions_status" AS ENUM('pending', 'approved', 'rejected');--> statement-breakpoint
CREATE TABLE "intentions" (
	"id" uuid PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"business" text NOT NULL,
	"message" text NOT NULL,
	"status" "intentions_status" DEFAULT 'pending' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL,
	CONSTRAINT "intentions_email_unique" UNIQUE("email")
);
