# Medical Diagnosis Assistant

A hybrid AI-powered medical diagnosis system combining Knowledge Engineering (rule-based) and Machine Learning approaches. Features a modern React frontend and Flask backend API.

## Features

- **Symptom-Based Diagnosis**: Enter patient symptoms to get AI-powered disease predictions
- **Chest X-Ray Analysis**: Upload chest X-ray images for pneumonia detection (optional)
- **Hybrid Approach**: Combines rule-based knowledge engineering with machine learning
- **Multiple Result Views**: Compare rule-based, ML, and hybrid diagnosis results
- **Disease Information**: Get detailed descriptions and precautions for diagnosed diseases
- **Modern UI**: Beautiful, responsive React interface with image preview

## Project Structure

```
.
├── backend/              # Flask API server
│   ├── app.py           # Main Flask application
│   └── requirements.txt  # Python dependencies
├── frontend/            # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── App.js       # Main app component
│   │   └── index.js     # Entry point
│   └── package.json     # Node dependencies
├── models/              # Trained ML models and data
├── dataset.csv          # Symptom dataset
└── README.md
```

## Prerequisites

- Python 3.8+
- Node.js 16+ and npm
- Trained models in the `models/` directory (from the Jupyter notebook)

## Installation

### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment (recommended)
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 2. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install
```

## Running the Application

### 1. Start the Flask Backend

```bash
cd backend
python app.py
```

The API will run on `http://localhost:5000`

### 2. Start the React Frontend

```bash
cd frontend
npm start
```

The frontend will run on `http://localhost:3000` and automatically open in your browser.

## API Endpoints

### `GET /api/health`
Health check endpoint

### `GET /api/symptoms`
Get list of all available symptoms

### `POST /api/diagnose`
Submit symptoms and/or X-ray image for diagnosis

**Request (JSON):**
```json
{
  "symptoms": ["cough", "fever", "chest pain"]
}
```

**Request (Form Data with X-ray):**
- `symptoms`: JSON string of symptoms array
- `xray`: Image file (PNG, JPG, JPEG, BMP)

**Response:**
```json
{
  "diagnosis": {
    "hybrid_results": [
      {"disease": "Pneumonia", "score": 0.95}
    ],
    "ke_results": [...],
    "ml_results": [...],
    "top_disease": "Pneumonia",
    "disease_info": {...},
    "xray_probability": 0.87
  },
  "symptoms_count": 3
}
```

### `POST /api/xray-predict`
Predict pneumonia from X-ray image only

**Request:**
- Form data with `xray` file

**Response:**
```json
{
  "pneumonia_probability": 0.87,
  "normal_probability": 0.13,
  "prediction": "Pneumonia",
  "confidence": 0.87
}
```

### `GET /api/disease-info/<disease_name>`
Get detailed information about a specific disease

## Usage

1. **Enter Symptoms**: 
   - Type symptoms manually (comma-separated) or
   - Search and select from the available symptoms list

2. **Upload X-Ray (Optional)**:
   - Click to select or drag and drop a chest X-ray image
   - Supported formats: PNG, JPG, JPEG, BMP (max 16MB)
   - Preview the image before analysis
   - Can be used alone or combined with symptoms

3. **Get Diagnosis**: 
   - Click "Get Diagnosis" to analyze symptoms
   - Or click "Analyze X-Ray" for X-ray-only analysis
   - View results in three tabs:
     - **Hybrid Results**: Combined rule-based + ML predictions (with X-ray boost if provided)
     - **Rule-Based (KE)**: Knowledge engineering results
     - **Machine Learning**: ML model predictions

4. **Review Results**:
   - See top 5 disease predictions with confidence scores
   - View X-ray analysis results (if uploaded)
   - View detailed information about the primary diagnosis
   - Read descriptions, precautions, and associated symptoms

## Important Notes

⚠️ **Medical Disclaimer**: This system is for educational and research purposes only. It should NOT be used as a substitute for professional medical advice, diagnosis, or treatment. Always consult qualified healthcare professionals for medical concerns.

## Troubleshooting

### Backend Issues

- **Models not loading**: Ensure all model files exist in the `models/` directory
- **Port already in use**: Change the port in `app.py` (line with `app.run()`)
- **X-ray model not available**: The CNN model (`pneumonia_model.keras`) is optional. The system works without it for symptom-based diagnosis only
- **TensorFlow errors**: If you don't need X-ray analysis, you can remove TensorFlow from requirements.txt

### Frontend Issues

- **API connection errors**: Ensure the Flask backend is running on port 5000
- **Build errors**: Try deleting `node_modules` and running `npm install` again

## Development

### Backend Development

The Flask app uses:
- Flask for the web framework
- Flask-CORS for cross-origin requests
- scikit-learn for ML model loading
- joblib for model serialization

### Frontend Development

The React app uses:
- React 18
- Axios for API calls (configured via proxy)
- Modern CSS with flexbox/grid

## License

This project is for educational purposes.

