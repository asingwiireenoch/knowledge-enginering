import React, { useEffect, useRef } from 'react';
import './ResultsModal.css';

function ResultsModal({ diagnosis, xrayResult, onClose, isOpen }) {
    const modalRef = useRef(null);

    useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === 'Escape' && isOpen) {
                onClose();
            }
        };

        const handleClickOutside = (e) => {
            if (modalRef.current && !modalRef.current.contains(e.target) && isOpen) {
                onClose();
            }
        };

        document.addEventListener('keydown', handleEscape);
        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            document.removeEventListener('keydown', handleEscape);
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div className="results-modal-overlay">
            <div className="results-modal" ref={modalRef}>
                <div className="modal-header">
                    <h2>
                        {diagnosis && xrayResult ? '🩺 Complete Medical Analysis' :
                         diagnosis ? '🩺 Diagnostic Results' :
                         xrayResult ? '🫁 X-Ray Analysis Results' :
                         '🩺 Medical Results'}
                    </h2>
                    <button className="close-button" onClick={onClose}>
                        ✕
                    </button>
                </div>

                <div className="modal-content">
                    {(diagnosis || xrayResult) ? (
                        <div className="analysis-results">
                            {/* X-ray Only Results */}
                            {xrayResult && !diagnosis && (
                                <div className="results-section">
                                    <h3>🔬 X-Ray Analysis Summary</h3>
                                    <div className="summary-card">
                                        <div className="summary-highlight">
                                            <div className="result-icon">
                                                {xrayResult.prediction === 'Pneumonia' ? '🚨' : '✅'}
                                            </div>
                                            <div className="result-details">
                                                <div className="result-status">
                                                    <strong>{xrayResult.prediction || 'Unknown'}</strong> Detected
                                                </div>
                                                <div className="result-confidence">
                                                    Confidence: {xrayResult.confidence ? Math.round(xrayResult.confidence * 100) : 0}%
                                                </div>
                                            </div>
                                        </div>
                                        <div className="result-message">
                                            {xrayResult.prediction === 'Pneumonia'
                                                ? '⚠️ Signs of pneumonia detected. Please consult a healthcare professional for proper diagnosis and treatment.'
                                                : '✅ No signs of pneumonia detected in the X-ray image.'
                                            }
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Diagnosis Results */}
                            {diagnosis && diagnosis.diagnosis && (
                                <>
                                    {/* Primary Diagnosis */}
                                    {diagnosis.diagnosis.top_disease && (
                                        <div className="results-section">
                                            <h3>🔍 Primary Diagnosis</h3>
                                            <div className="diagnosis-card">
                                                <div className="disease-name">
                                                    <strong>{diagnosis.diagnosis.top_disease}</strong>
                                                </div>
                                                {diagnosis.diagnosis.hybrid_results && Array.isArray(diagnosis.diagnosis.hybrid_results) && diagnosis.diagnosis.hybrid_results.length > 0 && (
                                                    <div className="confidence-score">
                                                        Confidence: <span className="score-value">{Math.round(diagnosis.diagnosis.hybrid_results[0].score * 100)}%</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {/* Disease Information */}
                                    {diagnosis.diagnosis.disease_info?.description && (
                                        <div className="results-section">
                                            <h3>📋 Disease Description</h3>
                                            <div className="description-card">
                                                <p>{diagnosis.diagnosis.disease_info.description}</p>
                                            </div>
                                        </div>
                                    )}

                                    {/* Precautions */}
                                    {diagnosis.diagnosis.disease_info?.precautions && Array.isArray(diagnosis.diagnosis.disease_info.precautions) && diagnosis.diagnosis.disease_info.precautions.length > 0 && (
                                        <div className="results-section">
                                            <h3>⚠️ Precautions</h3>
                                            <div className="precautions-list">
                                                {diagnosis.diagnosis.disease_info.precautions.map((precaution, index) => (
                                                    <div key={index} className="precaution-item">
                                                        <span className="precaution-number">{index + 1}</span>
                                                        <span className="precaution-text">{typeof precaution === 'string' ? precaution : 'Follow medical advice'}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Medications */}
                                    {diagnosis.diagnosis.disease_info?.medications && Array.isArray(diagnosis.diagnosis.disease_info.medications) && diagnosis.diagnosis.disease_info.medications.length > 0 && (
                                        <div className="results-section">
                                            <h3>💊 Recommended Medications</h3>
                                            <div className="medications-list">
                                                {diagnosis.diagnosis.disease_info.medications.map((medication, index) => (
                                                    <div key={index} className="medication-item">
                                                        <span className="medication-name">
                                                            {typeof medication === 'string' ? medication : (medication.name || 'Medication prescribed')}
                                                        </span>
                                                        <span className="medication-dosage">
                                                            {medication.dosage || 'As prescribed'}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Analysis Summary */}
                                    {diagnosis.symptoms_count !== undefined && (
                                        <div className="results-section">
                                            <h3>📈 Analysis Summary</h3>
                                            <div className="analysis-summary">
                                                <div className="summary-item">
                                                    <span className="summary-label">Symptoms Analyzed:</span>
                                                    <span className="summary-value">{diagnosis.symptoms_count}</span>
                                                </div>
                                                <div className="summary-item">
                                                    <span className="summary-label">Diagnostic Method:</span>
                                                    <span className="summary-value">Hybrid AI (Knowledge + Machine Learning)</span>
                                                </div>
                                                {diagnosis.diagnosis?.xray_probability !== null && (
                                                    <div className="summary-item">
                                                        <span className="summary-label">X-Ray Analysis:</span>
                                                        <span className="summary-value">Included</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}

                            {/* X-Ray Details (when both diagnosis and xray exist) */}
                            {diagnosis && xrayResult && (
                                <div className="results-section">
                                    <h3>🫁 X-Ray Analysis Details</h3>
                                    <div className="xray-card">
                                        <div className="xray-prediction">
                                            <div className="prediction-label">Prediction:</div>
                                            <div className={`prediction-value ${xrayResult.prediction === 'Pneumonia' ? 'pneumonia' : 'normal'}`}>
                                                {xrayResult.prediction || 'Normal'}
                                            </div>
                                        </div>

                                        {xrayResult.confidence && (
                                            <div className="confidence-display">
                                                <div className="confidence-label">Confidence:</div>
                                                <div className="confidence-value">
                                                    {Math.round((xrayResult.confidence || xrayResult.pneumonia_probability || 0) * 100)}%
                                                </div>
                                            </div>
                                        )}

                                        {xrayResult.pneumonia_probability !== undefined && xrayResult.normal_probability !== undefined && (
                                            <div className="probability-breakdown">
                                                <div className="probability-bars">
                                                    <div className="prob-bar pneumonia">
                                                        <span className="prob-label">Pneumonia</span>
                                                        <div className="prob-fill pneumonia" style={{ width: `${xrayResult.pneumonia_probability * 100}%` }}>
                                                            <span className="prob-percentage">{Math.round(xrayResult.pneumonia_probability * 100)}%</span>
                                                        </div>
                                                    </div>
                                                    <div className="prob-bar normal">
                                                        <span className="prob-label">Normal</span>
                                                        <div className="prob-fill normal" style={{ width: `${xrayResult.normal_probability * 100}%` }}>
                                                            <span className="prob-percentage">{Math.round(xrayResult.normal_probability * 100)}%</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="no-results">
                            <div className="no-results-icon">🤔</div>
                            <h3>No Results Available</h3>
                            <p>Please perform a diagnosis or X-ray analysis first.</p>
                        </div>
                    )}
                </div>

                <div className="modal-footer">
                    <div className="modal-actions">
                        <button className="print-button" onClick={() => window.print()}>
                            🖨️ Print Results
                        </button>
                        <button className="close-modal-button" onClick={onClose}>
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ResultsModal;