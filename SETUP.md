# Quick Setup Guide

## Step 1: Install Backend Dependencies

Open a terminal in the project root and run:

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

## Step 2: Install Frontend Dependencies

Open a **new** terminal and run:

```bash
cd frontend
npm install
```

## Step 3: Start the Backend

In the backend terminal (with venv activated):

```bash
cd backend
python app.py
```

You should see:
```
✓ ML model loaded
✓ Symptoms list loaded
✓ Ontology loaded
✓ Rules engine loaded
✓ Hybrid system initialized
Flask API Server Starting...
 * Running on http://0.0.0.0:5000
```

## Step 4: Start the Frontend

In the frontend terminal:

```bash
cd frontend
npm start
```

The browser should automatically open to `http://localhost:3000`

## Alternative: Use Batch Files (Windows)

You can also use the provided batch files:
- Double-click `start_backend.bat` to start the Flask server
- Double-click `start_frontend.bat` to start the React app

## Troubleshooting

### Backend won't start
- Make sure you're in the `backend` directory
- Check that all model files exist in the `models/` folder
- Ensure Python virtual environment is activated

### Frontend won't start
- Make sure you ran `npm install` first
- Check that Node.js is installed: `node --version`
- Try deleting `node_modules` and running `npm install` again

### API connection errors
- Ensure the Flask backend is running on port 5000
- Check the browser console for CORS errors
- Verify the proxy setting in `frontend/package.json`

## Testing the API

You can test the backend directly:

```bash
# Health check
curl http://localhost:5000/api/health

# Get symptoms list
curl http://localhost:5000/api/symptoms

# Test diagnosis
curl -X POST http://localhost:5000/api/diagnose \
  -H "Content-Type: application/json" \
  -d "{\"symptoms\": [\"cough\", \"fever\", \"chest pain\"]}"
```
















