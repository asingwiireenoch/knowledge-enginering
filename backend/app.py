from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import json
import joblib
import numpy as np
import pandas as pd
from PIL import Image
import io
import base64
from pathlib import Path
from werkzeug.utils import secure_filename

app = Flask(__name__)
# Enable CORS for React frontend with proper configuration
CORS(app, resources={
    r"/api/*": {
        "origins": ["http://localhost:3000", "http://127.0.0.1:3000"],
        "methods": ["GET", "POST", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"]
    }
})

# Global variables for models
ml_model = None
all_symptoms = None
ontology = None
rules_engine = None
hybrid_system = None
cnn_model = None  # For X-ray predictions

# Configuration
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'bmp', 'PNG', 'JPG', 'JPEG', 'BMP'}  # Case insensitive
MAX_FILE_SIZE = 16 * 1024 * 1024  # 16MB

# Create upload folder if it doesn't exist
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

class MedicalOntology:
    """Medical ontology containing diseases, symptoms, and their relationships"""
    
    def __init__(self):
        self.diseases = {}
        self.symptoms = {}
        self.disease_symptom_map = {}
        self.severity_levels = {'Low': 1, 'Medium': 2, 'High': 3}
        
    def add_disease(self, disease_name, description='', symptoms_list=None, precautions=None):
        """Add a disease to the ontology"""
        self.diseases[disease_name] = {
            'description': description,
            'symptoms': symptoms_list or [],
            'precautions': precautions or []
        }
        self.disease_symptom_map[disease_name] = symptoms_list or []
        
    def add_symptom(self, symptom_name, description='', severity='Medium'):
        """Add a symptom to the ontology"""
        self.symptoms[symptom_name] = {
            'description': description,
            'severity': severity,
            'severity_level': self.severity_levels.get(severity, 2)
        }
        
    def get_disease_info(self, disease_name):
        """Retrieve disease information"""
        return self.diseases.get(disease_name, None)

class DiagnosticRules:
    """Diagnostic rules for disease inference"""
    
    def __init__(self):
        self.rules = []
        self.rule_count = 0
    
    def add_rule(self, rule_id, condition, conclusion, confidence):
        """Add a diagnostic rule"""
        self.rules.append({
            'id': rule_id,
            'condition': condition,
            'conclusion': conclusion,
            'confidence': confidence,
            'description': f"If {' AND '.join(condition)} THEN {conclusion} (confidence: {confidence})"
        })
        self.rule_count += 1

class InferenceEngine:
    """Forward chaining inference engine for diagnostic reasoning"""
    
    def __init__(self, ontology, rules_engine):
        self.ontology = ontology
        self.rules_engine = rules_engine
        self.inference_history = []
        # Symptom synonyms and variations for better matching
        self.symptom_synonyms = {
            'chest pain': ['chest_pain', 'chestpain', 'chest discomfort'],
            'shortness of breath': ['shortness_of_breath', 'breathlessness', 'difficulty breathing', 'difficulty_breathing'],
            'stomach pain': ['stomach_pain', 'abdominal pain', 'abdominal_pain', 'belly pain', 'belly_pain'],
            'joint pain': ['joint_pain', 'jointpain', 'arthralgia'],
            'body aches': ['body_aches', 'body aches', 'muscle pain', 'muscle_pain', 'myalgia'],
            'high fever': ['high_fever', 'highfever', 'fever high'],
            'sore throat': ['sore_throat', 'sorethroat', 'throat pain', 'throat_pain'],
            'runny nose': ['runny_nose', 'runnynose', 'nasal discharge'],
            'throat irritation': ['throat_irritation', 'throatirritation'],
            'chest tightness': ['chest_tightness', 'chesttightness'],
            'white patches': ['white_patches', 'whitepatches'],
            'dark urine': ['dark_urine', 'darkurine'],
            'yellowing of skin': ['yellowing_of_skin', 'yellowingofskin', 'jaundice'],
            'burning sensation': ['burning_sensation', 'burningsensation'],
            'dry mouth': ['dry_mouth', 'drymouth'],
            'increased hunger': ['increased_hunger', 'increasedhunger'],
        }
    
    def normalize_symptom(self, symptom):
        """Normalize symptom name for matching"""
        symptom = symptom.strip().lower().replace(' ', '_')
        # Check synonyms
        for key, synonyms in self.symptom_synonyms.items():
            if symptom in synonyms or symptom == key.replace(' ', '_'):
                return key.replace(' ', '_')
        return symptom
    
    def match_symptom(self, patient_symptom, rule_symptom):
        """Check if patient symptom matches rule symptom (with fuzzy matching)"""
        patient_norm = self.normalize_symptom(patient_symptom)
        rule_norm = self.normalize_symptom(rule_symptom)
        
        # Exact match
        if patient_norm == rule_norm:
            return True
        
        # Check if one contains the other
        if patient_norm in rule_norm or rule_norm in patient_norm:
            return True
        
        # Check synonyms
        for key, synonyms in self.symptom_synonyms.items():
            if patient_norm in synonyms and rule_norm == key.replace(' ', '_'):
                return True
            if rule_norm in synonyms and patient_norm == key.replace(' ', '_'):
                return True
        
        return False
    
    def infer(self, patient_symptoms):
        """Perform forward chaining inference with improved symptom matching"""
        # Normalize all patient symptoms
        normalized_patient_symptoms = [self.normalize_symptom(s) for s in patient_symptoms]
        symptoms_set = set(normalized_patient_symptoms)
        
        inferred_diseases = {}
        fired_rules = []
        
        for rule in self.rules_engine.rules:
            # Check if rule conditions match (with fuzzy matching)
            matched_conditions = 0
            total_conditions = len(rule['condition'])
            
            for rule_symptom in rule['condition']:
                rule_symptom_norm = self.normalize_symptom(rule_symptom)
                # Check if any patient symptom matches this rule symptom
                for patient_symptom in normalized_patient_symptoms:
                    if self.match_symptom(patient_symptom, rule_symptom_norm):
                        matched_conditions += 1
                        break
            
            # Rule fires if at least 80% of conditions match (allows for minor variations)
            if matched_conditions >= max(1, int(total_conditions * 0.8)):
                disease = rule['conclusion']
                # Adjust confidence based on match ratio
                match_ratio = matched_conditions / total_conditions
                confidence = rule['confidence'] * match_ratio
                
                if disease not in inferred_diseases:
                    inferred_diseases[disease] = confidence
                else:
                    inferred_diseases[disease] = max(inferred_diseases[disease], confidence)
                
                fired_rules.append({
                    'rule_id': rule['id'],
                    'disease': disease,
                    'confidence': confidence,
                    'match_ratio': match_ratio
                })
        
        sorted_diseases = sorted(inferred_diseases.items(), key=lambda x: x[1], reverse=True)
        return sorted_diseases, fired_rules

class HybridDiagnosisSystem:
    """Hybrid system combining KE rules with ML predictions"""
    
    def __init__(self, inference_engine, ml_model, all_symptoms):
        self.inference_engine = inference_engine
        self.ml_model = ml_model
        self.all_symptoms = all_symptoms
    
    def normalize_symptom_for_ml(self, symptom):
        """Normalize symptom for ML feature matching"""
        symptom = symptom.strip().lower().replace(' ', '_')
        # Remove common variations
        symptom = symptom.replace('-', '_').replace('.', '')
        return symptom
    
    def match_symptom_to_feature(self, patient_symptom, feature_symptom):
        """Match patient symptom to ML feature with fuzzy matching"""
        patient_norm = self.normalize_symptom_for_ml(patient_symptom)
        feature_norm = self.normalize_symptom_for_ml(feature_symptom)
        
        # Exact match
        if patient_norm == feature_norm:
            return True
        
        # Check if one contains the other (for compound symptoms)
        if patient_norm in feature_norm or feature_norm in patient_norm:
            return True
        
        # Check word-by-word matching for multi-word symptoms
        patient_words = set(patient_norm.split('_'))
        feature_words = set(feature_norm.split('_'))
        
        # If significant overlap, consider it a match
        if len(patient_words) > 0 and len(feature_words) > 0:
            overlap = len(patient_words.intersection(feature_words))
            if overlap >= min(len(patient_words), len(feature_words)) * 0.6:
                return True
        
        return False
    
    def diagnose(self, patient_symptoms, ke_weight=0.5, ml_weight=0.5):
        """Generate hybrid diagnosis with improved accuracy"""
        # Get KE-based inference
        ke_diseases, ke_rules = self.inference_engine.infer(patient_symptoms)
        
        # Get ML-based prediction with improved symptom matching
        patient_symptoms_normalized = [self.normalize_symptom_for_ml(s) for s in patient_symptoms]
        
        # Create feature vector with fuzzy matching
        feature_vector = np.zeros(len(self.all_symptoms))
        for i, feature_symptom in enumerate(self.all_symptoms):
            feature_symptom_lower = feature_symptom.lower()
            # Check if any patient symptom matches this feature
            for patient_symptom in patient_symptoms_normalized:
                if self.match_symptom_to_feature(patient_symptom, feature_symptom_lower):
                    feature_vector[i] = 1
                    break
        
        feature_vector = feature_vector.reshape(1, -1)
        
        ml_predictions = self.ml_model.predict_proba(feature_vector)[0]
        ml_classes = self.ml_model.classes_
        ml_diseases = list(zip(ml_classes, ml_predictions))
        ml_diseases.sort(key=lambda x: x[1], reverse=True)
        
        # Combine predictions with adaptive weighting
        combined_scores = {}
        
        # If KE has high confidence results, give it more weight
        has_high_ke_confidence = ke_diseases and ke_diseases[0][1] > 0.7
        if has_high_ke_confidence:
            ke_weight = 0.6
            ml_weight = 0.4
        else:
            # If ML has very high probability, trust it more
            if ml_diseases and ml_diseases[0][1] > 0.8:
                ke_weight = 0.4
                ml_weight = 0.6
        
        # Add KE scores with boost for multiple rules firing
        rule_count_boost = min(len(ke_rules) * 0.05, 0.15)  # Up to 15% boost
        for disease, confidence in ke_diseases:
            boosted_confidence = min(confidence + rule_count_boost, 1.0)
            combined_scores[disease] = ke_weight * boosted_confidence
        
        # Add ML scores with emphasis on top predictions
        for idx, (disease, probability) in enumerate(ml_diseases[:10]):
            # Top ML predictions get slight boost
            ml_boost = 0.1 if idx < 3 else 0.0
            boosted_probability = min(probability + ml_boost, 1.0)
            
            if disease in combined_scores:
                combined_scores[disease] += ml_weight * boosted_probability
            else:
                combined_scores[disease] = ml_weight * boosted_probability
        
        # Normalize scores to 0-1 range
        if combined_scores:
            max_score = max(combined_scores.values())
            if max_score > 0:
                combined_scores = {k: v / max_score for k, v in combined_scores.items()}
        
        # Sort by combined score
        final_diagnosis = sorted(combined_scores.items(), key=lambda x: x[1], reverse=True)
        
        return {
            'ke_results': ke_diseases[:5],
            'ml_results': ml_diseases[:5],
            'hybrid_results': final_diagnosis[:5],
            'ke_rules': ke_rules,
            'symptoms_count': len(patient_symptoms)
        }

def load_pneumonia_cnn(model_path):
    """Load the Pneumonia CNN model if available"""
    try:
        if not os.path.exists(model_path):
            print(f"⚠ CNN model file not found at: {model_path}")
            return None
        
        print(f"Attempting to load CNN model from: {model_path}")
        try:
            import tensorflow as tf
            from tensorflow.keras.models import load_model
        except ImportError:
            try:
                from keras.models import load_model
            except ImportError:
                print("⚠ TensorFlow/Keras not available")
                return None
        
        model = load_model(model_path, compile=False)
        input_shape = model.input_shape
        if isinstance(input_shape, (list, tuple)) and len(input_shape) >= 3:
            shape_info = f"{input_shape[1]}x{input_shape[2]}"
        else:
            shape_info = "unknown"
        print(f"✓ CNN model loaded successfully (input shape: {shape_info})")
        return model
    except Exception as e:
        print(f"⚠ Error loading CNN model: {e}")
        import traceback
        traceback.print_exc()
        return None

def predict_pneumonia_probability(image_path, model, target_size=None):
    """Returns probability of Pneumonia (0.0 → 1.0)"""
    try:
        import tensorflow as tf
        from tensorflow.keras.applications.efficientnet import preprocess_input
        
        # Get target size from model if not provided
        if target_size is None:
            if hasattr(model, 'input_shape') and model.input_shape:
                # Model expects (batch, height, width, channels)
                if len(model.input_shape) >= 3:
                    target_size = (model.input_shape[1], model.input_shape[2])
                else:
                    target_size = (224, 224)  # Default for EfficientNet
            else:
                target_size = (224, 224)  # Default
        
        print(f"Processing image with target size: {target_size}")
        
        # Load and preprocess image
        try:
            img = Image.open(image_path)
            original_mode = img.mode
            print(f"Original image size: {img.size}, mode: {original_mode}")
            
            # Convert to RGB if needed (handles grayscale, RGBA, etc.)
            if img.mode != 'RGB':
                print(f"Converting image from {img.mode} to RGB")
                if img.mode == 'L':  # Grayscale
                    img = img.convert('RGB')
                elif img.mode == 'RGBA':  # With alpha channel
                    # Create white background and paste image
                    rgb_img = Image.new('RGB', img.size, (255, 255, 255))
                    rgb_img.paste(img, mask=img.split()[3] if len(img.split()) == 4 else None)
                    img = rgb_img
                else:
                    img = img.convert('RGB')
            print(f"Final image mode: {img.mode}")
        except Exception as e:
            print(f"Error opening image: {e}")
            import traceback
            traceback.print_exc()
            return None
        
        # Resize image
        img = img.resize(target_size, Image.Resampling.LANCZOS)
        print(f"Resized image to: {img.size}")
        
        # Convert to array and preprocess
        x = np.array(img).astype('float32')
        print(f"Image array shape: {x.shape}, dtype: {x.dtype}, min: {x.min()}, max: {x.max()}")
        
        # Apply EfficientNet preprocessing
        x = preprocess_input(x)
        print(f"After preprocessing - shape: {x.shape}, min: {x.min():.2f}, max: {x.max():.2f}")
        
        # Add batch dimension
        x = np.expand_dims(x, axis=0)
        print(f"Final input shape: {x.shape}")
        
        # Predict
        print("Running prediction...")
        pred = model.predict(x, verbose=0)
        print(f"Raw prediction output: {pred}, shape: {pred.shape}")
        
        # Handle different output shapes
        if len(pred.shape) > 1:
            pred = pred[0]  # Get first batch item
        
        print(f"Processed prediction: {pred}, shape: {pred.shape}")
        
        if len(pred.shape) == 0 or pred.shape[0] == 1:
            # Sigmoid output (single value) or scalar
            pneumonia_prob = float(pred[0] if hasattr(pred, '__len__') and len(pred) > 0 else pred)
        elif pred.shape[0] == 2:
            # Softmax output [Normal, Pneumonia]
            pneumonia_prob = float(pred[1])
        else:
            pneumonia_prob = float(pred[0])  # fallback
        
        print(f"Final pneumonia probability: {pneumonia_prob:.4f}")
        return pneumonia_prob
        
    except ImportError as e:
        print(f"TensorFlow not available for X-ray analysis: {e}")
        return None
    except Exception as e:
        print(f"Image processing error: {e}")
        import traceback
        traceback.print_exc()
        return None

def load_models():
    """Load all trained models and data"""
    global ml_model, all_symptoms, ontology, rules_engine, hybrid_system, cnn_model
    
    try:
        # Determine base directory (parent of backend folder)
        base_dir = Path(__file__).parent.parent
        models_dir = base_dir / 'models'
        
        # Load ML model
        model_path = models_dir / 'ml_model.joblib'
        if not model_path.exists():
            raise FileNotFoundError(f"Model file not found: {model_path}")
        ml_model = joblib.load(str(model_path))
        print("✓ ML model loaded")
        
        # Load symptoms list
        symptoms_path = models_dir / 'all_symptoms.json'
        with open(symptoms_path, 'r') as f:
            all_symptoms = json.load(f)
        print("✓ Symptoms list loaded")
        
        # Load ontology
        ontology_path = models_dir / 'ontology.json'
        with open(ontology_path, 'r') as f:
            ontology_data = json.load(f)
        
        ontology = MedicalOntology()
        ontology.diseases = ontology_data.get('diseases', {})
        ontology.symptoms = ontology_data.get('symptoms', {})
        print("✓ Ontology loaded")
        
        # Load rules
        rules_path = models_dir / 'rules.json'
        with open(rules_path, 'r') as f:
            rules_data = json.load(f)
        
        rules_engine = DiagnosticRules()
        for rule in rules_data:
            rules_engine.add_rule(
                rule['id'],
                rule['condition'],
                rule['conclusion'],
                rule['confidence']
            )
        print("✓ Rules engine loaded")
        
        # Try to load CNN model (optional)
        cnn_path = models_dir / 'pneumonia_model.keras'
        cnn_model = load_pneumonia_cnn(str(cnn_path))
        
        # Create inference engine and hybrid system
        inference_engine = InferenceEngine(ontology, rules_engine)
        hybrid_system = HybridDiagnosisSystem(inference_engine, ml_model, all_symptoms)
        print("✓ Hybrid system initialized")
        
        return True
    except Exception as e:
        print(f"Error loading models: {e}")
        import traceback
        traceback.print_exc()
        return False

def allowed_file(filename):
    if '.' not in filename:
        return False
    ext = filename.rsplit('.', 1)[1].lower()
    return ext in [e.lower() for e in ALLOWED_EXTENSIONS]

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'models_loaded': ml_model is not None
    }), 200, {'Content-Type': 'application/json'}

@app.route('/api/symptoms', methods=['GET'])
def get_symptoms():
    """Get list of all available symptoms"""
    if all_symptoms is None:
        return jsonify({'error': 'Models not loaded'}), 500, {'Content-Type': 'application/json'}
    
    return jsonify({
        'symptoms': all_symptoms,
        'count': len(all_symptoms)
    }), 200, {'Content-Type': 'application/json'}

@app.route('/api/diagnose', methods=['POST'])
def diagnose():
    """Diagnose based on symptoms and optionally X-ray image"""
    if hybrid_system is None:
        return jsonify({'error': 'Models not loaded'}), 500, {'Content-Type': 'application/json'}
    
    try:
        symptoms = []
        xray_probability = None
        
        # Get symptoms from form data or JSON
        if 'symptoms' in request.form:
            try:
                symptoms = json.loads(request.form['symptoms'])
            except:
                symptoms = []
        elif request.is_json:
            data = request.json
            symptoms = data.get('symptoms', [])
        
        # Check if request has file (X-ray image)
        if 'xray' in request.files:
            file = request.files['xray']
            if file and file.filename and allowed_file(file.filename):
                filename = secure_filename(file.filename)
                filepath = os.path.join(UPLOAD_FOLDER, filename)
                file.save(filepath)
                
                # Predict pneumonia probability from X-ray
                if cnn_model is not None:
                    print(f"Processing X-ray for combined diagnosis: {filepath}")
                    xray_probability = predict_pneumonia_probability(filepath, cnn_model)
                    if xray_probability is not None:
                        print(f"X-ray probability: {xray_probability:.4f}")
                    # Clean up uploaded file
                    try:
                        os.remove(filepath)
                    except:
                        pass
                else:
                    # Clean up even if model not available
                    try:
                        os.remove(filepath)
                    except:
                        pass
        
        if not symptoms and xray_probability is None:
            return jsonify({'error': 'No symptoms or X-ray image provided'}), 400, {'Content-Type': 'application/json'}
        
        # Get diagnosis from symptoms
        diagnosis_result = None
        if symptoms:
            diagnosis_result = hybrid_system.diagnose(symptoms)
        else:
            # If only X-ray, create minimal diagnosis structure
            diagnosis_result = {
                'ke_results': [],
                'ml_results': [],
                'hybrid_results': [],
                'ke_rules': [],
                'symptoms_count': 0
            }
        
        # Combine with X-ray results if available
        hybrid_results = dict(diagnosis_result['hybrid_results']) if diagnosis_result['hybrid_results'] else {}
        
        if xray_probability is not None:
            cnn_weight = 0.4
            if 'Pneumonia' in hybrid_results:
                hybrid_results['Pneumonia'] = min(hybrid_results['Pneumonia'] + cnn_weight * xray_probability, 1.0)
            else:
                hybrid_results['Pneumonia'] = cnn_weight * xray_probability
        
        # Sort final results
        final_results = sorted(hybrid_results.items(), key=lambda x: x[1], reverse=True)[:5]
        
        # Get disease information for top result
        top_disease = final_results[0][0] if final_results else None
        disease_info = None
        if top_disease:
            disease_info = ontology.get_disease_info(top_disease)
        
        response = {
            'diagnosis': {
                'ke_results': [{'disease': d, 'confidence': float(c)} for d, c in diagnosis_result['ke_results']],
                'ml_results': [{'disease': str(d), 'probability': float(p)} for d, p in diagnosis_result['ml_results']],
                'hybrid_results': [{'disease': d, 'score': float(s)} for d, s in final_results],
                'fired_rules': diagnosis_result['ke_rules'],
                'top_disease': top_disease,
                'disease_info': disease_info,
                'xray_probability': float(xray_probability) if xray_probability is not None else None
            },
            'symptoms_count': diagnosis_result['symptoms_count']
        }
        
        return jsonify(response), 200, {'Content-Type': 'application/json'}
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500, {'Content-Type': 'application/json'}

@app.route('/api/disease-info/<disease_name>', methods=['GET'])
def get_disease_info(disease_name):
    """Get detailed information about a disease"""
    if ontology is None:
        return jsonify({'error': 'Models not loaded'}), 500
    
    disease_info = ontology.get_disease_info(disease_name)
    if disease_info is None:
        return jsonify({'error': 'Disease not found'}), 404
    
    return jsonify(disease_info)

@app.route('/api/xray-predict', methods=['POST'])
def predict_xray():
    """Predict pneumonia from X-ray image only"""
    try:
        if 'xray' not in request.files:
            return jsonify({'error': 'No X-ray image provided'}), 400, {'Content-Type': 'application/json'}
        
        file = request.files['xray']
        if not file or not file.filename:
            return jsonify({'error': 'No file selected'}), 400, {'Content-Type': 'application/json'}
        
        if not allowed_file(file.filename):
            return jsonify({'error': 'Invalid file type. Allowed: PNG, JPG, JPEG, BMP'}), 400, {'Content-Type': 'application/json'}
        
        # Check if CNN model is available
        if cnn_model is None:
            # Return a helpful message with instructions
            base_dir = Path(__file__).parent.parent
            model_path = base_dir / 'models' / 'pneumonia_model.keras'
            model_exists = model_path.exists()
            
            return jsonify({
                'error': 'X-ray analysis model not available',
                'message': 'The CNN model for X-ray analysis is not loaded. To enable X-ray analysis, run: python train_pneumonia_simple.py',
                'model_available': False,
                'model_file_exists': model_exists,
                'instructions': 'Run "python train_pneumonia_simple.py" in the project root to train the model. After training completes, restart the Flask backend.',
                'note': 'The symptom-based diagnosis works perfectly without the X-ray model!'
            }), 503, {'Content-Type': 'application/json'}
        
        filename = secure_filename(file.filename)
        filepath = os.path.join(UPLOAD_FOLDER, filename)
        file.save(filepath)
        
        # Predict
        print(f"Processing X-ray image: {filepath}")
        probability = predict_pneumonia_probability(filepath, cnn_model)
        
        # Clean up
        try:
            os.remove(filepath)
        except Exception as e:
            print(f"Warning: Could not remove temp file: {e}")
        
        if probability is None:
            return jsonify({
                'error': 'Failed to process image',
                'message': 'The image could not be processed. Please check: 1) Image is a valid chest X-ray, 2) File format is supported (JPEG/PNG), 3) Image is not corrupted.',
                'model_available': True,
                'debug_info': 'Check backend console for detailed error messages'
            }), 500, {'Content-Type': 'application/json'}
        
        result = {
            'pneumonia_probability': float(probability),
            'normal_probability': float(1 - probability),
            'prediction': 'Pneumonia' if probability > 0.5 else 'Normal',
            'confidence': float(probability) if probability > 0.5 else float(1 - probability),
            'model_available': True
        }
        
        return jsonify(result), 200, {'Content-Type': 'application/json'}
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e), 'message': 'An error occurred while processing the X-ray image'}), 500, {'Content-Type': 'application/json'}

if __name__ == '__main__':
    print("Loading models...")
    if load_models():
        print("\n" + "="*50)
        print("Flask API Server Starting...")
        print("="*50)
        app.run(debug=True, host='0.0.0.0', port=5000)
    else:
        print("Failed to load models. Please check model files.")

