# Study Hub v2
Rewritten project with frontend styled like the design you uploaded and connected to a local Node backend.
## Quick start
1. unzip study-hub-v2.zip and `cd study-hub-v2`
2. run `npm install`
3. copy `.env.example` -> `.env` and edit `MONGODB_URI` if needed
4. (optional) `npm run seed`
5. `npm start` and open http://localhost:5000
## What to edit before deploying locally
- .env (MONGODB_URI, PORT)
- Ensure `uploads/` is writable
- For production, add authentication, validation, HTTPS, etc.
