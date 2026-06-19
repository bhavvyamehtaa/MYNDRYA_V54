# MYNDRYA Railway Cloudinary Backend

Backend for the MYNDRYA Android timed capture app.

## What It Stores

- Short user ID, user name, and gender
- HR and SpO2
- Steps
- Accelerometer X/Y/Z
- Movement label
- Snapshot captured flag
- Audio recorded flag
- Cloudinary snapshot and audio links
- Ring/glasses connection status

## CSV Output

CSV export columns are intentionally simple:

```text
date,time,user_id,user_name,gender,heart_rate,spo2,accelerometer_x,accelerometer_y,accelerometer_z,movement_level,steps,snapshot_captured,audio_recorded,snapshot_url,audio_url,ring_connected,glasses_connected
```

## Environment Variables

Set these in Railway:

```env
MYSQL_HOST=your_mysql_host
MYSQL_PORT=3306
MYSQL_USER=your_mysql_user
MYSQL_PASSWORD=your_mysql_password
MYSQL_DATABASE=your_database_name

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

PORT=8080
CORS_ORIGIN=*
```

## SQL

Import:

```text
sql/schema.sql
```

The SQL stays inside the `sql` folder.

## Main Routes

```text
POST /sync/batch
GET  /export/all.csv
GET  /export/csv/:userId
GET  /health
```

The Android app posts timed ring and glasses data to `/sync/batch`.
