-- ENUM constraints for the entities in the database --
CREATE TYPE user_role_enum AS ENUM (
    'artist',
    'admin'
);
CREATE TYPE release_type_enum AS ENUM (
    'album',
    'ep',
    'single'
);
CREATE TYPE visibility_release_enum AS ENUM (
    'draft',
    'private',
    'public',
    'unlisted'
);
CREATE TYPE visibility_track_enum AS ENUM (
    'private',
    'public',
    'unlisted'
);
CREATE TYPE transcoding_status_enum AS ENUM (
    'pending',
    'processing',
    'completed',
    'failed'
);
CREATE TYPE track_file_type_enum AS ENUM (
    'original',
    'mp3',
    'aac',
    'ogg'
);
CREATE TYPE processing_job_type_enum AS ENUM (
    'transcode',
    'metadata_extraction',
    'waveform_generation'
);
CREATE TYPE processing_job_status_enum AS ENUM (
    'pending',
    'processing',
    'completed',
    'failed',
    'retrying'
);

-- USER table --
CREATE TABLE user (user_id UUID PRIMARY KEY, 
username VARCHAR(50) UNIQUE NOT NULL, 
email VARCHAR(255) UNIQUE NOT NULL, 
password_hash VARCHAR(255) NOT NULL, 
role user_role_enum NOT NULL, 
created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP);

-- ARTIST_PROFILE table --
CREATE TABLE artist_profile (artist_id UUID PRIMARY KEY, 
user_id UUID UNIQUE NOT NULL, 
artist_name VARCHAR(100) UNIQUE NOT NULL, 
bio TEXT, 
profile_image VARCHAR(500), 
social_links JSONB,
creation_date TIMESTAMP NOT NULL DEFAULT
CURRENT_TIMESTAMP,
CONSTRAINT fk_artist_user FOREIGN KEY (user_id) REFERENCES "user"(user_id) ON DELETE CASCADE
);

-- GENRE table --
CREATE TABLE genre (genre_id UUID PRIMARY KEY,
name VARCHAR(100) UNIQUE NOT NULL,
slug VARCHAR(120) UNIQUE NOT NULL,
created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- RELEASE table --
CREATE TABLE release (release_id UUID PRIMARY KEY,
artist_id UUID NOT NULL,
genre_id UUID,
title VARCHAR(200) NOT NULL,
description TEXT,
release_type release_type_enum NOT NULL,
cover_artwork VARCHAR(500),
visibility_status visibility_release_enum NOT NULL DEFAULT 'draft',
is_published BOOLEAN NOT NULL DEFAULT FALSE,
published_at TIMESTAMP,
total_tracks INTEGER NOT NULL DEFAULT 0,
created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
CONSTRAINT chk_total_tracks CHECK (total_tracks >= 0),
CONSTRAINT fk_release_artist FOREIGN KEY (artist_id) REFERENCES artist_profile(artist_id) ON DELETE CASCADE,
CONSTRAINT fk_release_genre FOREIGN KEY (genre_id) REFERENCES genre(genre_id) ON DELETE SET NULL);

-- TRACK table --
CREATE TABLE track (track_id UUID PRIMARY KEY,
artist_id UUID NOT NULL,
genre_id UUID,
title VARCHAR(200) NOT NULL,
description TEXT,
duration_seconds INTEGER,
visibility_status visibility_track_enum NOT NULL DEFAULT 'private',
play_count BIGINT NOT NULL DEFAULT 0,
transcoding_status transcoding_status_enum NOT NULL DEFAULT 'pending',
created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
CONSTRAINT chk_track_duration CHECK (duration_seconds IS NULL
OR duration_seconds > 0),
CONSTRAINT chk_play_count CHECK (play_count >= 0),
CONSTRAINT fk_track_artist FOREIGN KEY (artist_id) REFERENCES artist_profile(artist_id) ON DELETE CASCADE,
CONSTRAINT fk_track_genre FOREIGN KEY (genre_id) REFERENCES genre(genre_id) ON DELETE SET NULL
);

-- RELEASE_TRACK table --
CREATE TABLE release_track (release_track_id UUID PRIMARY KEY,
release_id UUID NOT NULL,
track_id UUID NOT NULL,
track_number INTEGER NOT NULL,
created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
CONSTRAINT chk_track_number CHECK (track_number > 0),
CONSTRAINT uq_release_track UNIQUE (release_id, track_id),
CONSTRAINT uq_release_track_number UNIQUE (release_id, track_number),
CONSTRAINT fk_release_track_release FOREIGN KEY (release_id) REFERENCES release(release_id) ON DELETE CASCADE,
CONSTRAINT fk_release_track_track FOREIGN KEY (track_id) REFERENCES track(track_id) ON DELETE CASCADE);

-- TRACK_FILE table --
CREATE TABLE track_file (track_file_id UUID PRIMARY KEY,
track_id UUID NOT NULL, 
file_type track_file_type_enum NOT NULL,
codec VARCHAR(50), 
bitrate INTEGER,
sample_rate INTEGER,
duration_seconds INTEGER,
file_size BIGINT NOT NULL,
mime_type VARCHAR(100) NOT NULL,
file_path VARCHAR(500) UNIQUE NOT NULL,
checksum VARCHAR(255) NOT NULL,
is_primary BOOLEAN NOT NULL DEFAULT FALSE,
processing_status transcoding_status_enum NOT NULL DEFAULT 'pending',
created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
CONSTRAINT chk_bitrate CHECK (bitrate IS NULL OR bitrate > 0),
CONSTRAINT chk_sample_rate CHECK (sample_rate IS NULL OR sample_rate > 0),
CONSTRAINT chk_file_duration CHECK (duration_seconds IS NULL OR duration_seconds > 0),
CONSTRAINT chk_file_size CHECK (file_size > 0),
CONSTRAINT fk_track_file_track FOREIGN KEY (track_id) REFERENCES track(track_id) ON DELETE CASCADE);

-- Ensure only one primary file per track --
CREATE UNIQUE INDEX uq_primary_track_file
ON track_file(track_id)
WHERE is_primary = TRUE;

-- PROCESSING_JOB table --
CREATE TABLE processing_job (processing_job_id UUID PRIMARY KEY,
track_id UUID NOT NULL,
job_type processing_job_type_enum NOT NULL,
status processing_job_status_enum NOT NULL DEFAULT 'pending',
retry_count INTEGER NOT NULL DEFAULT 0,
started_at TIMESTAMP,
completed_at TIMESTAMP,
error_message TEXT,
celery_task_id VARCHAR(255) UNIQUE,
worker_name VARCHAR(255),
logs JSONB,
created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
CONSTRAINT chk_retry_count CHECK (retry_count >= 0),
CONSTRAINT fk_processing_job_track FOREIGN KEY (track_id) REFERENCES track(track_id) ON DELETE CASCADE);