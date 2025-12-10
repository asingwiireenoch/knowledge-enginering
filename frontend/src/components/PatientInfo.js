import React, { useState } from 'react';
import './PatientInfo.css';

function PatientInfo({ onPatientInfoChange }) {
    const [patientInfo, setPatientInfo] = useState({
        age: '',
        gender: '',
        weight: '',
        height: '',
        bloodPressure: '',
        temperature: '',
        heartRate: '',
        medicalHistory: [],
        allergies: '',
        medications: '',
        smoking: '',
        alcohol: ''
    });

    const handleChange = (field, value) => {
        const updatedInfo = { ...patientInfo, [field]: value };
        setPatientInfo(updatedInfo);
        if (onPatientInfoChange) {
            onPatientInfoChange(updatedInfo);
        }
    };

    const handleMedicalHistoryToggle = (condition) => {
        const currentHistory = patientInfo.medicalHistory;
        const updatedHistory = currentHistory.includes(condition)
            ? currentHistory.filter(item => item !== condition)
            : [...currentHistory, condition];

        handleChange('medicalHistory', updatedHistory);
    };

    const medicalConditions = [
        'Diabetes', 'Hypertension', 'Heart Disease', 'Asthma', 'COPD',
        'Cancer', 'Kidney Disease', 'Liver Disease', 'Thyroid Issues',
        'Autoimmune Disorders', 'Mental Health Conditions'
    ];

    return (
        <div className="patient-info-container">
            <div className="patient-card">
                <div className="patient-header">
                    <h3>🏥 Patient Information</h3>
                    <p>Complete patient assessment for accurate diagnosis</p>
                </div>

                <div className="patient-form">
                    {/* Basic Demographics */}
                    <div className="form-section">
                        <h4>📋 Basic Information</h4>
                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="age">Age</label>
                                <input
                                    type="number"
                                    id="age"
                                    min="0"
                                    max="120"
                                    value={patientInfo.age}
                                    onChange={(e) => handleChange('age', e.target.value)}
                                    placeholder="Enter age"
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="gender">Gender</label>
                                <select
                                    id="gender"
                                    value={patientInfo.gender}
                                    onChange={(e) => handleChange('gender', e.target.value)}
                                >
                                    <option value="">Select Gender</option>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="other">Other</option>
                                    <option value="prefer-not-to-say">Prefer not to say</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Vital Signs */}
                    <div className="form-section">
                        <h4>❤️ Vital Signs</h4>
                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="temperature">Temperature (°C)</label>
                                <input
                                    type="number"
                                    id="temperature"
                                    step="0.1"
                                    min="30"
                                    max="45"
                                    value={patientInfo.temperature}
                                    onChange={(e) => handleChange('temperature', e.target.value)}
                                    placeholder="36.5"
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="heartRate">Heart Rate (bpm)</label>
                                <input
                                    type="number"
                                    id="heartRate"
                                    min="30"
                                    max="200"
                                    value={patientInfo.heartRate}
                                    onChange={(e) => handleChange('heartRate', e.target.value)}
                                    placeholder="72"
                                />
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="bloodPressure">Blood Pressure</label>
                                <input
                                    type="text"
                                    id="bloodPressure"
                                    value={patientInfo.bloodPressure}
                                    onChange={(e) => handleChange('bloodPressure', e.target.value)}
                                    placeholder="120/80"
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="weight">Weight (kg)</label>
                                <input
                                    type="number"
                                    id="weight"
                                    step="0.1"
                                    min="20"
                                    max="300"
                                    value={patientInfo.weight}
                                    onChange={(e) => handleChange('weight', e.target.value)}
                                    placeholder="70"
                                />
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="height">Height (cm)</label>
                                <input
                                    type="number"
                                    id="height"
                                    min="50"
                                    max="250"
                                    value={patientInfo.height}
                                    onChange={(e) => handleChange('height', e.target.value)}
                                    placeholder="170"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Medical History */}
                    <div className="form-section">
                        <h4>📜 Medical History</h4>
                        <div className="medical-history-grid">
                            {medicalConditions.map(condition => (
                                <label key={condition} className="checkbox-item">
                                    <input
                                        type="checkbox"
                                        checked={patientInfo.medicalHistory.includes(condition)}
                                        onChange={() => handleMedicalHistoryToggle(condition)}
                                    />
                                    <span className="checkmark"></span>
                                    {condition}
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Lifestyle & Additional Info */}
                    <div className="form-section">
                        <h4>🏃‍♂️ Lifestyle & Additional Information</h4>
                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="smoking">Smoking Status</label>
                                <select
                                    id="smoking"
                                    value={patientInfo.smoking}
                                    onChange={(e) => handleChange('smoking', e.target.value)}
                                >
                                    <option value="">Select</option>
                                    <option value="never">Never</option>
                                    <option value="former">Former smoker</option>
                                    <option value="current">Current smoker</option>
                                    <option value="occasional">Occasional</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label htmlFor="alcohol">Alcohol Consumption</label>
                                <select
                                    id="alcohol"
                                    value={patientInfo.alcohol}
                                    onChange={(e) => handleChange('alcohol', e.target.value)}
                                >
                                    <option value="">Select</option>
                                    <option value="none">None</option>
                                    <option value="light">Light (1-2 drinks/day)</option>
                                    <option value="moderate">Moderate (3-4 drinks/day)</option>
                                    <option value="heavy">Heavy (5+ drinks/day)</option>
                                </select>
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group full-width">
                                <label htmlFor="allergies">Allergies</label>
                                <input
                                    type="text"
                                    id="allergies"
                                    value={patientInfo.allergies}
                                    onChange={(e) => handleChange('allergies', e.target.value)}
                                    placeholder="List any known allergies (medications, foods, etc.)"
                                />
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group full-width">
                                <label htmlFor="medications">Current Medications</label>
                                <textarea
                                    id="medications"
                                    value={patientInfo.medications}
                                    onChange={(e) => handleChange('medications', e.target.value)}
                                    placeholder="List current medications and dosages"
                                    rows="3"
                                />
                            </div>
                        </div>
                    </div>

                    {/* BMI Calculator Display */}
                    {patientInfo.weight && patientInfo.height && (
                        <div className="bmi-display">
                            <h4>⚖️ Body Mass Index (BMI)</h4>
                            <div className="bmi-result">
                                <span className="bmi-value">
                                    {(() => {
                                        const heightM = patientInfo.height / 100;
                                        const bmi = (patientInfo.weight / (heightM * heightM)).toFixed(1);
                                        let category = '';
                                        let className = '';

                                        if (bmi < 18.5) {
                                            category = 'Underweight';
                                            className = 'underweight';
                                        } else if (bmi < 25) {
                                            category = 'Normal';
                                            className = 'normal';
                                        } else if (bmi < 30) {
                                            category = 'Overweight';
                                            className = 'overweight';
                                        } else {
                                            category = 'Obese';
                                            className = 'obese';
                                        }

                                        return (
                                            <span>
                                                <strong>{bmi}</strong> - <span className={className}>{category}</span>
                                            </span>
                                        );
                                    })()}
                                </span>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default PatientInfo;





