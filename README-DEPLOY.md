# Spend Smart - Render deployment

## Deploy
1. Push the contents of this folder to a GitHub repository (do not upload node_modules).
2. In Render, choose **New + -> Web Service** and connect the repository.
3. Use:
   - Runtime: Node
   - Build command: `npm install`
   - Start command: `npm start`
4. Create the service and wait for deployment.

## Keep expense data between restarts
The app stores expenses in a JSON file. Render's default filesystem is ephemeral, so data can be lost on redeploy/restart.
For persistent storage on Render, attach a persistent disk with mount path `/var/data` and add this environment variable:
- `DATA_FILE` = `/var/data/expenses.json`

The persistent disk may incur a charge depending on your Render plan. Without it, treat this deployment as a temporary demo; use a database for a production app.

## Local run
Run `npm install`, then `npm start`, and open http://localhost:3000.
