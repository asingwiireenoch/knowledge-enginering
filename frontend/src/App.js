import React, { useState, useEffect } from 'react';
import './App.css';
import DiagnosisForm from './components/DiagnosisForm';
import XrayUpload from './components/XrayUpload';
import ResultsDisplay from './components/ResultsDisplay';
import Header from './components/Header';

function App() {
    const [availableSymptoms, setAvailableSymptoms] = useState([]);
    const [diagnosis, setDiagnosis] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [xrayResult, setXrayResult] = useState(null);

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

            setDiagnosis(data);
            if (data.diagnosis.xray_probability !== null) {
                setXrayResult({
                    probability: data.diagnosis.xray_probability,
                    prediction: data.diagnosis.xray_probability > 0.5 ? 'Pneumonia' : 'Normal'
                });
            }

            // Auto-scroll to results after a brief delay
            setTimeout(() => {
                const resultsElement = document.querySelector('.results-container');
                if (resultsElement) {
                    resultsElement.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start',
                        inline: 'nearest'
                    });
                }
            }, 100);
        } catch (err) {
            setError(err.message);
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

            setXrayResult(data);
        } catch (err) {
            setError(err.message);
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
                <DiagnosisForm
                    availableSymptoms={availableSymptoms}
                    onDiagnose={handleDiagnose}
                    loading={loading}
                    xrayFile={null}
                />
                <XrayUpload
                    onXrayPredict={handleXrayOnly}
                    loading={loading}
                />
                {error && (
                    <div className="error-message">
                        <p>Error: {error}</p>
                    </div>
                )}
                {xrayResult && !diagnosis && xrayResult.model_available !== false && (
                    <div className="xray-result-card">
                        <h3>X-Ray Analysis Result</h3>
                        <div className="xray-result-content">
                            <div className="result-item-large">
                                <span className="result-label">Prediction:</span>
                                <span className={`result-value ${xrayResult.prediction === 'Pneumonia' ? 'pneumonia' : 'normal'}`}>
                                    {xrayResult.prediction}
                                </span>
                            </div>
                            <div className="result-item-large">
                                <span className="result-label">Confidence:</span>
                                <span className="result-value">
                                    {Math.round((xrayResult.confidence || xrayResult.pneumonia_probability) * 100)}%
                                </span>
                            </div>
                            {xrayResult.pneumonia_probability !== undefined && (
                                <div className="probability-breakdown">
                                    <div className="prob-item">
                                        <span>Pneumonia: {Math.round(xrayResult.pneumonia_probability * 100)}%</span>
                                        <div className="prob-bar">
                                            <div
                                                className="prob-fill pneumonia"
                                                style={{ width: `${xrayResult.pneumonia_probability * 100}%` }}
                                            />
                                        </div>
                                    </div>
                                    <div className="prob-item">
                                        <span>Normal: {Math.round(xrayResult.normal_probability * 100)}%</span>
                                        <div className="prob-bar">
                                            <div
                                                className="prob-fill normal"
                                                style={{ width: `${xrayResult.normal_probability * 100}%` }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
                {diagnosis && <ResultsDisplay diagnosis={diagnosis} xrayResult={xrayResult} />}
            </div>
        </div>
    );
}

export default App;

