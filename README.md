# AgriSense

AgriSense is a software-only precision agriculture hackathon prototype.

It simulates farm sensor data and provides:
- soil moisture monitoring
- NPK monitoring
- weather conditions
- smart irrigation recommendations
- irrigation controls
- analytics
- crop-specific thresholds
- simulated live sensor updates

## Run locally

Requirements:
- Node.js 18+ (20 LTS recommended)

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Deploy to Vercel

1. Create a GitHub repository and upload this folder.
2. Import the repository into Vercel.
3. Vercel detects Next.js automatically.
4. Build command: `next build`
5. No environment variables are required for this demo.

## Important

The sensor stream is simulated for the hackathon. The API routes are the backend layer. Later, `/api/farm` can be replaced or extended to read real IoT data from an ESP32/Firebase/Supabase service.

## Suggested pitch

"AgriSense transforms raw farm conditions into actionable decisions. For this prototype, sensor data is simulated, but the software architecture is ready to receive live IoT data."
