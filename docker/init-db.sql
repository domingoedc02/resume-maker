-- ResumeMaker Database Initialization Script
-- This script runs when the PostgreSQL container is first created

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom types
DO $$ BEGIN
    CREATE TYPE account_tier AS ENUM ('BETA', 'FREE', 'PREMIUM');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE paper_size AS ENUM ('A4', 'LETTER');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Note: Tables will be created by Spring Boot JPA/Hibernate
-- This script is for any custom initialization needed

-- Grant privileges (useful for production)
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO resumemaker;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO resumemaker;
