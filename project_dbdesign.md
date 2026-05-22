# Bandcamp Database Design

---------------------------------------------------------------------------------------------------------------------------------------------------

## 1. User

### Attributes
- user_id
- username
- email
- password_hash
- role
- created_at

### Constraints
- user_id is PRIMARY KEY
- username is UNIQUE and NOT NULL
- email is UNIQUE and NOT NULL
- password_hash is NOT NULL
- role is NOT NULL
- role can only be:
  - 'artist'
  - 'admin'

### Relationships
- User (1) -------- (0,1) Artist_Profile
  - A user may or may not have an artist profile
  - Every artist profile must belong to exactly one user

### Business Constraints
- Only users with role = 'artist' can own an Artist_Profile
- A user cannot be both artist and admin simultaneously

-------------------------------------------------------------------------------------------------

## 2. Artist_Profile

### Attributes
- artist_id
- user_id
- artist_name
- bio
- profile_image
- social_links
- creation_date

### Constraints
- artist_id is PRIMARY KEY
- user_id is FOREIGN KEY referencing User(user_id)
- user_id is UNIQUE and NOT NULL
- artist_name is UNIQUE and NOT NULL
- bio can be NULL
- bio is limited to 100 words
- profile_image can be NULL
- profile_image must be .jpg or .png
- profile_image size must not exceed 5MB
- social_links can be NULL
- creation_date is NOT NULL
- creation_date has DEFAULT CURRENT_TIMESTAMP

### Relationships
- Artist_Profile (1) -------- (0,N) Release
  - An artist can create multiple releases
  - Every release must belong to exactly one artist

- Artist_Profile (1) -------- (0,N) Track
  - An artist can upload multiple tracks
  - Every track must belong to exactly one artist

### Business Constraints
- Artist names must be globally unique
- Every Artist_Profile must correspond to exactly one artist user

-------------------------------------------------------------------------------------------------

## 3. Genre

### Attributes
- genre_id
- name
- slug
- created_at

### Constraints
- genre_id is PRIMARY KEY
- name is UNIQUE and NOT NULL
- slug is UNIQUE and NOT NULL
- created_at is NOT NULL
- created_at has DEFAULT CURRENT_TIMESTAMP

### Relationships
- Genre (1) -------- (0,N) Track
  - A genre can categorize multiple tracks
  - A track may or may not belong to a genre

- Genre (1) -------- (0,N) Release
  - A genre can categorize multiple releases
  - A release may or may not belong to a genre

### Business Constraints
- Genre names should be standardized for consistency
- slug must remain URL-friendly and unique

-------------------------------------------------------------------------------------------------

## 4. Release

### Attributes
- release_id
- artist_id
- genre_id
- title
- description
- release_type
- cover_artwork
- visibility_status
- is_published
- published_at
- total_tracks
- created_at
- updated_at

### Constraints
- release_id is PRIMARY KEY
- artist_id is FOREIGN KEY referencing Artist_Profile(artist_id)
- artist_id is NOT NULL
- genre_id is FOREIGN KEY referencing Genre(genre_id)
- genre_id can be NULL
- title is NOT NULL
- description can be NULL
- release_type is NOT NULL
- release_type can only be:
  - 'album'
  - 'ep'
  - 'single'
- cover_artwork can be NULL
- cover_artwork must be .jpg or .png
- cover_artwork size must not exceed 10MB
- visibility_status is NOT NULL
- visibility_status can only be:
  - 'draft'
  - 'private'
  - 'public'
  - 'unlisted'
- visibility_status has DEFAULT 'draft'
- is_published is NOT NULL
- is_published has DEFAULT FALSE
- published_at can be NULL
- total_tracks is NOT NULL
- total_tracks has DEFAULT 0
- total_tracks >= 0
- created_at is NOT NULL
- created_at has DEFAULT CURRENT_TIMESTAMP
- updated_at is NOT NULL
- updated_at has DEFAULT CURRENT_TIMESTAMP

### Relationships
- Artist_Profile (1) -------- (0,N) Release
  - An artist can create multiple releases
  - Every release must belong to exactly one artist

- Genre (1) -------- (0,N) Release
  - A genre can categorize multiple releases
  - A release may or may not belong to a genre

### Business Constraints
- If is_published = TRUE, then published_at must NOT be NULL
- A release cannot be published unless:
  - it contains at least one track
  - all required Track_Files exist
  - processing completed successfully
- All tracks inside a release must belong to the same artist as the release

-------------------------------------------------------------------------------------------------

## 5. Track

### Attributes
- track_id
- artist_id
- genre_id
- title
- description
- duration_seconds
- visibility_status
- play_count
- transcoding_status
- created_at
- updated_at

### Constraints
- track_id is PRIMARY KEY
- artist_id is FOREIGN KEY referencing Artist_Profile(artist_id)
- artist_id is NOT NULL
- genre_id is FOREIGN KEY referencing Genre(genre_id)
- genre_id can be NULL
- title is NOT NULL
- description can be NULL
- duration_seconds can be NULL
- If NOT NULL:
  - duration_seconds > 0
- visibility_status is NOT NULL
- visibility_status can only be:
  - 'private'
  - 'public'
  - 'unlisted'
- visibility_status has DEFAULT 'private'
- play_count is NOT NULL
- play_count has DEFAULT 0
- play_count >= 0
- transcoding_status is NOT NULL
- transcoding_status can only be:
  - 'pending'
  - 'processing'
  - 'completed'
  - 'failed'
- transcoding_status has DEFAULT 'pending'
- created_at is NOT NULL
- created_at has DEFAULT CURRENT_TIMESTAMP
- updated_at is NOT NULL
- updated_at has DEFAULT CURRENT_TIMESTAMP

### Relationships
- Artist_Profile (1) -------- (0,N) Track
  - An artist can upload multiple tracks
  - Every track must belong to exactly one artist

- Genre (1) -------- (0,N) Track
  - A genre can categorize multiple tracks
  - A track may or may not belong to a genre

### Business Constraints
- A track cannot become public until transcoding is completed
- Every track must have exactly one original uploaded Track_File
- Uploaded audio formats allowed:
  - .wav
  - .mp3
  - .flac
  - .aiff
- Uploaded filenames should be sanitized for security

-------------------------------------------------------------------------------------------------

## 6. Release_Track

### Attributes
- release_track_id
- release_id
- track_id
- track_number
- created_at

### Constraints
- release_track_id is PRIMARY KEY
- release_id is FOREIGN KEY referencing Release(release_id)
- release_id is NOT NULL
- track_id is FOREIGN KEY referencing Track(track_id)
- track_id is NOT NULL
- track_number is NOT NULL
- track_number > 0
- created_at is NOT NULL
- created_at has DEFAULT CURRENT_TIMESTAMP
- UNIQUE(release_id, track_id)
- UNIQUE(release_id, track_number)

### Relationships
- Release (1) -------- (0,N) Release_Track
  - A release can contain multiple tracks
  - Every Release_Track entry belongs to exactly one release

- Track (1) -------- (0,N) Release_Track
  - A track can appear in multiple releases
  - Every Release_Track entry references exactly one track

### Business Constraints
- Track numbering inside a release must remain unique
- Removing a track from a release should update total_tracks
- Track.artist_id must match Release.artist_id

-------------------------------------------------------------------------------------------------

## 7. Track_File

### Attributes
- track_file_id
- track_id
- file_type
- codec
- bitrate
- sample_rate
- duration_seconds
- file_size
- mime_type
- file_path
- checksum
- is_primary
- processing_status
- created_at

### Constraints
- track_file_id is PRIMARY KEY
- track_id is FOREIGN KEY referencing Track(track_id)
- track_id is NOT NULL
- file_type is NOT NULL
- file_type can only be:
  - 'original'
  - 'mp3'
  - 'aac'
  - 'ogg'
- codec can be NULL
- bitrate can be NULL while processing is pending
- If NOT NULL:
  - bitrate > 0
- sample_rate can be NULL while processing is pending
- If NOT NULL:
  - sample_rate > 0
- duration_seconds can be NULL while processing is pending
- If NOT NULL:
  - duration_seconds > 0
- file_size is NOT NULL
- file_size > 0
- mime_type is NOT NULL
- file_path is UNIQUE and NOT NULL
- checksum is NOT NULL
- is_primary is NOT NULL
- is_primary has DEFAULT FALSE
- processing_status is NOT NULL
- processing_status can only be:
  - 'pending'
  - 'processing'
  - 'completed'
  - 'failed'
- processing_status has DEFAULT 'pending'
- created_at is NOT NULL
- created_at has DEFAULT CURRENT_TIMESTAMP

### Relationships
- Track (1) -------- (0,N) Track_File
  - A track can have multiple audio files
  - Every Track_File belongs to exactly one track

### Business Constraints
- Each track must contain exactly one original uploaded file
- A track may contain multiple generated files:
  - mp3
  - aac
  - ogg
- Only ONE Track_File per track can have:
  - is_primary = TRUE
- Generated files can only exist after successful transcoding
- Metadata values (bitrate, sample_rate, duration_seconds, codec) must be extracted using FFmpeg/ffprobe
- A generated file cannot exist unless an original file exists for the same track

-------------------------------------------------------------------------------------------------

## 8. Processing_Job

### Attributes
- processing_job_id
- track_id
- job_type
- status
- retry_count
- started_at
- completed_at
- error_message
- celery_task_id
- worker_name
- logs
- created_at

### Constraints
- processing_job_id is PRIMARY KEY
- track_id is FOREIGN KEY referencing Track(track_id)
- track_id is NOT NULL
- job_type is NOT NULL
- job_type can only be:
  - 'transcode'
  - 'metadata_extraction'
  - 'waveform_generation'
- status is NOT NULL
- status can only be:
  - 'pending'
  - 'processing'
  - 'completed'
  - 'failed'
  - 'retrying'
- status has DEFAULT 'pending'
- retry_count is NOT NULL
- retry_count has DEFAULT 0
- retry_count >= 0
- started_at can be NULL
- completed_at can be NULL
- error_message can be NULL
- celery_task_id is UNIQUE
- celery_task_id can be NULL
- worker_name can be NULL
- logs can be NULL
- created_at is NOT NULL
- created_at has DEFAULT CURRENT_TIMESTAMP

### Relationships
- Track (1) -------- (0,N) Processing_Job
  - A track can have multiple processing jobs
  - Every processing job belongs to exactly one track

### Business Constraints
- A processing job cannot exist without a corresponding track
- If status = 'processing', then started_at should NOT be NULL
- If status = 'completed', then completed_at should NOT be NULL
- If status = 'failed', then error_message should contain failure details
- Failed jobs should be retryable
- Metadata extraction jobs must complete before metadata-dependent fields are populated
- Transcoding jobs must generate:
  - mp3
  - aac
  - ogg
- Generated Track_File records should only be created after successful transcoding
- Processing lifecycle:
  - pending → processing → completed
  - OR
  - failed → retrying → processing

---------------------------------------------------------------------------------------------------------------------------------------------------