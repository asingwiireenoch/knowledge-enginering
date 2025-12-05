import React, { useState, useEffect } from 'react';
import './App.css';
import DiagnosisForm from './components/DiagnosisForm';
import XrayUpload from './components/XrayUpload';
import ResultsModal from './components/ResultsModal';
import Header from './components/Header';
import PatientInfo from './components/PatientInfo';
import MedicalCalculators from './components/MedicalCalculators';
import EmergencyIndicators from './components/EmergencyIndicators';

function App() {
    const [availableSymptoms, setAvailableSymptoms] = useState([]);
    const [diagnosis, setDiagnosis] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [xrayResult, setXrayResult] = useState(null);
    const [patientInfo, setPatientInfo] = useState({});
    const [selectedSymptoms, setSelectedSymptoms] = useState([]);
    const [showResultsModal, setShowResultsModal] = useState(false);

    const handlePatientInfoChange = (info) => {
        setPatientInfo(info);
    };

    const handleCloseResultsModal = () => {
        setShowResultsModal(false);
    };

    // Check if video loads
    useEffect(() => {
        const video = document.querySelector('.background-video');
        if (video) {
            video.addEventListener('error', (e) => {
                console.error('Video failed to load:', e);
            });
            video.addEventListener('loadeddata', () => {
                console.log('Background video loaded successfully');
            });
        }
    }, []);

    useEffect(() => {
        // Load available symptoms on mount
        fetch('/api/symptoms')
            .then(async (res) => {
                if (!res.ok) {
                    const text = await res.text();
                    throw new Error(`HTTP ${res.status}: ${text}`);
                }
                const contentType = res.headers.get('content-type');
                if (!contentType || !contentType.includes('application/json')) {
                    throw new Error('Response is not JSON');
                }
                return res.json();
            })
            .then(data => {
                if (data.symptoms) {
                    setAvailableSymptoms(data.symptoms);
                }
            })
            .catch(err => {
                console.error('Error loading symptoms:', err);
                setError('Failed to connect to backend. Please ensure the Flask server is running on port 5000.');
            });
    }, []);

    const handleDiagnose = async (selectedSymptoms, xrayFile = null) => {
        // Validation
        if (!selectedSymptoms || selectedSymptoms.length === 0) {
            setError('Please select at least one symptom before diagnosis.');
            return;
        }

        setLoading(true);
        setError(null);
        setDiagnosis(null);
        setXrayResult(null);

        try {
            const formData = new FormData();
            formData.append('symptoms', JSON.stringify(selectedSymptoms));

            if (xrayFile) {
                formData.append('xray', xrayFile);
            }

            const response = await fetch('/api/diagnose', {
                method: 'POST',
                body: formData,
            });

            // Check if response is JSON
            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                const text = await response.text();
                throw new Error(`Server error: ${text.substring(0, 100)}`);
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Diagnosis failed');
            }

            // Process diagnosis results
            const diagnosisData = {
                ...data,
                diagnosis: {
                    ...data.diagnosis,
                    disease: data.diagnosis.top_disease,
                    confidence: data.diagnosis.hybrid_results && data.diagnosis.hybrid_results.length > 0
                        ? data.diagnosis.hybrid_results[0].score
                        : 0,
                    symptoms: [], // We don't have this data from backend
                    description: data.diagnosis.disease_info?.description || 'No description available',
                    precautions: data.diagnosis.disease_info?.precautions || [],
                    medications: data.diagnosis.disease_info?.medications || []
                }
            };

            setDiagnosis(diagnosisData);

            // Process X-ray results if available
            if (data.diagnosis.xray_probability !== null) {
                setXrayResult({
                    prediction: data.diagnosis.xray_probability > 0.5 ? 'Pneumonia' : 'Normal',
                    confidence: data.diagnosis.xray_probability,
                    pneumonia_probability: data.diagnosis.xray_probability,
                    normal_probability: 1 - data.diagnosis.xray_probability
                });
            }

            // Show results modal immediately
            setShowResultsModal(true);
        } catch (err) {
            console.error('Diagnosis error:', err);
            setError(err.message || 'Failed to complete diagnosis. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleXrayOnly = async (formData) => {
        setLoading(true);
        setError(null);
        setDiagnosis(null);
        setXrayResult(null);

        try {
            const response = await fetch('/api/xray-predict', {
                method: 'POST',
                body: formData,
            });

            // Check if response is JSON
            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                const text = await response.text();
                throw new Error(`Server error: ${text.substring(0, 100)}`);
            }

            const data = await response.json();

            if (!response.ok) {
                // Provide more helpful error messages
                if (data.message) {
                    throw new Error(data.message);
                }
                throw new Error(data.error || 'X-ray analysis failed');
            }

            // Process X-ray results
            const xrayData = {
                prediction: data.prediction || (data.confidence > 0.5 ? 'Pneumonia' : 'Normal'),
                confidence: data.confidence || data.pneumonia_probability || 0,
                pneumonia_probability: data.pneumonia_probability || data.confidence || 0,
                normal_probability: data.normal_probability || (1 - (data.pneumonia_probability || data.confidence || 0))
            };

            setXrayResult(xrayData);

            // Show results modal immediately
            setShowResultsModal(true);
        } catch (err) {
            console.error('Diagnosis error:', err);
            setError(err.message || 'Failed to complete diagnosis. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="App">
            {/* Background Video */}
            <video
                className="background-video"
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                onError={(e) => {
                    console.error('Video error:', e);
                    console.error('Video source:', e.target.currentSrc || e.target.src);
                }}
                onLoadedData={() => {
                    console.log('Video loaded successfully');
                }}
                onCanPlay={() => {
                    console.log('Video can play');
                }}
            >
                <source src="/background-video.mp4" type="video/mp4" />
            </video>
            <Header />
            <div className="container">
                <PatientInfo onPatientInfoChange={handlePatientInfoChange} />
                <DiagnosisForm
                    availableSymptoms={availableSymptoms}
                    onDiagnose={handleDiagnose}
                    onSymptomsChange={setSelectedSymptoms}
                    loading={loading}
                    xrayFile={null}
                />
                <XrayUpload
                    onXrayPredict={handleXrayOnly}
                    loading={loading}
                />
                <MedicalCalculators />
                <EmergencyIndicators
                    patientInfo={patientInfo}
                    symptoms={selectedSymptoms}
                    diagnosis={diagnosis}
                />
                {error && (
                    <div className="error-message">
                        <p>Error: {error}</p>
                    </div>
                )}
            </div>

            <ResultsModal
                diagnosis={diagnosis}
                xrayResult={xrayResult}
                isOpen={showResultsModal}
                onClose={handleCloseResultsModal}
            />
        </div>
    );
}

export default App;

