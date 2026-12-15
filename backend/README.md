# Wakili backend

## Setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and set `MONGO_URI` to your MongoDB connection string.
3. Configure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` for blog image uploads.
4. Configure a long, random `BLOG_ADMIN_TOKEN` for private authoring and publishing API requests.
5. Start the API with `npm run dev` or `npm start`.

The API listens on port `5000` by default. `CLIENT_ORIGIN` controls the frontend origin allowed by CORS.

## Endpoints

Each resource supports `GET /`, `GET /:id`, `POST /`, `PATCH /:id`, and `DELETE /:id`:

- `/api/blogs` — published articles by default; add `?authoring=true` to list drafts for the authoring interface (requires an `Authorization: Bearer` header with the configured blog admin token). Create and update articles with `title`, `content`, optional `excerpt`, `coverImage`, `author`, `tags`, and `status` (`draft` or `published`). Slugs are generated from titles. All authoring and media routes require the author token.
- `/api/blogs/slug/:slug` — fetch a published article by its public slug.
- `POST /api/blogs/media` — upload an image using multipart field `image`; requires the author token and Cloudinary environment variables and accepts JPEG, PNG, WebP, or GIF up to 10 MB.
- `/api/meetings` — appointment requests; each meeting requires `clientName`, `clientEmail`, and `scheduledDate`. Set `status` to `accepted`, `declined`, or `completed` with `PATCH`. Status changes are retained in `statusHistory`.
- `/api/schedule` — personal tasks and self-scheduled meetings. Items require `title`, `type` (`task` or `meeting`), and `date` (`YYYY-MM-DD`); optional fields include `time` (`HH:mm`), `description`, `priority`, `participant`, and `status`.
- `/api/clients` — client and workspace records; each client requires `name` and a unique `email`. Contact details and `workspaceNotes` can be edited with `PATCH`; client status changes are retained in `statusHistory`.

`GET /api/health` returns the API health status. Invalid data receives a `400` response, duplicate unique values a `409`, and missing records a `404`.
