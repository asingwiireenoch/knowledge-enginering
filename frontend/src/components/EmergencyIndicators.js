import React, { useState, useEffect } from 'react';
import './EmergencyIndicators.css';

function EmergencyIndicators({ patientInfo = {}, symptoms = [], diagnosis = null }) {
    const [indicators, setIndicators] = useState([]);

    useEffect(() => {
        const newIndicators = [];

        // Vital Signs Emergency Checks
        if (patientInfo.temperature && parseFloat(patientInfo.temperature) > 38.5) {
            newIndicators.push({
                level: 'critical',
                title: 'High Fever',
                description: `Temperature: ${patientInfo.temperature}°C - Immediate medical attention required`,
                action: 'Seek emergency care immediately',
                icon: '🌡️'
            });
        } else if (patientInfo.temperature && parseFloat(patientInfo.temperature) > 37.5) {
            newIndicators.push({
                level: 'urgent',
                title: 'Elevated Temperature',
                description: `Temperature: ${patientInfo.temperature}°C - Monitor closely`,
                action: 'Contact healthcare provider',
                icon: '🌡️'
            });
        }

        if (patientInfo.heartRate && parseInt(patientInfo.heartRate) > 120) {
            newIndicators.push({
                level: 'urgent',
                title: 'Tachycardia',
                description: `Heart Rate: ${patientInfo.heartRate} bpm - Elevated heart rate detected`,
                action: 'Seek medical evaluation',
                icon: '❤️'
            });
        } else if (patientInfo.heartRate && parseInt(patientInfo.heartRate) < 50) {
            newIndicators.push({
                level: 'critical',
                title: 'Bradycardia',
                description: `Heart Rate: ${patientInfo.heartRate} bpm - Dangerously low heart rate`,
                action: 'Emergency medical attention required',
                icon: '❤️'
            });
        }

        // Blood Pressure Checks
        if (patientInfo.bloodPressure) {
            const bpMatch = patientInfo.bloodPressure.match(/(\d+)\/(\d+)/);
            if (bpMatch) {
                const systolic = parseInt(bpMatch[1]);
                const diastolic = parseInt(bpMatch[2]);

                if (systolic > 180 || diastolic > 120) {
                    newIndicators.push({
                        level: 'critical',
                        title: 'Hypertensive Crisis',
                        description: `Blood Pressure: ${patientInfo.bloodPressure} - Hypertensive emergency`,
                        action: 'Seek emergency care immediately',
                        icon: '🩸'
                    });
                } else if (systolic > 140 || diastolic > 90) {
                    newIndicators.push({
                        level: 'urgent',
                        title: 'High Blood Pressure',
                        description: `Blood Pressure: ${patientInfo.bloodPressure} - Requires medical attention`,
                        action: 'Consult healthcare provider',
                        icon: '🩸'
                    });
                }
            }
        }

        // Age-related concerns
        if (patientInfo.age && parseInt(patientInfo.age) > 65) {
            const urgentSymptoms = ['chest pain', 'shortness of breath', 'severe headache', 'confusion', 'fainting'];
            const hasUrgentSymptoms = symptoms.some(symptom =>
                urgentSymptoms.some(urgent => symptom.toLowerCase().includes(urgent))
            );

            if (hasUrgentSymptoms) {
                newIndicators.push({
                    level: 'critical',
                    title: 'Elderly Patient with Urgent Symptoms',
                    description: 'Elderly patients with chest pain, shortness of breath, or neurological symptoms require immediate evaluation',
                    action: 'Call emergency services',
                    icon: '👴'
                });
            }
        }

        // Critical symptoms check
        const criticalSymptoms = [
            'chest pain', 'severe shortness of breath', 'unconscious', 'seizure',
            'severe bleeding', 'stroke symptoms', 'heart attack', 'difficulty breathing'
        ];

        const hasCriticalSymptoms = symptoms.some(symptom =>
            criticalSymptoms.some(critical => symptom.toLowerCase().includes(critical))
        );

        if (hasCriticalSymptoms) {
            newIndicators.push({
                level: 'critical',
                title: 'Critical Symptoms Detected',
                description: 'Patient reports symptoms requiring immediate medical intervention',
                action: 'Call emergency services (911/112/000)',
                icon: '🚨'
            });
        }

        // Medication interactions (simplified check)
        if (patientInfo.medications && patientInfo.allergies) {
            const medications = patientInfo.medications.toLowerCase();
            const allergies = patientInfo.allergies.toLowerCase();

            // Check for common medication allergy combinations
            if ((medications.includes('penicillin') && allergies.includes('penicillin')) ||
                (medications.includes('aspirin') && allergies.includes('aspirin'))) {
                newIndicators.push({
                    level: 'urgent',
                    title: 'Potential Medication Allergy',
                    description: 'Patient reports allergy to current medication',
                    action: 'Discontinue medication and seek medical advice',
                    icon: '💊'
                });
            }
        }

        // BMI critical ranges
        if (patientInfo.weight && patientInfo.height) {
            const heightM = patientInfo.height / 100;
            const bmi = patientInfo.weight / (heightM * heightM);

            if (bmi < 16) {
                newIndicators.push({
                    level: 'urgent',
                    title: 'Severely Underweight',
                    description: `BMI: ${bmi.toFixed(1)} - Severe malnutrition or underlying condition`,
                    action: 'Medical evaluation required',
                    icon: '⚖️'
                });
            } else if (bmi > 40) {
                newIndicators.push({
                    level: 'urgent',
                    title: 'Severe Obesity',
                    description: `BMI: ${bmi.toFixed(1)} - Increased risk of complications`,
                    action: 'Consult healthcare provider for management',
                    icon: '⚖️'
                });
            }
        }

        // Medical history risk factors
        const highRiskConditions = ['heart disease', 'diabetes', 'cancer', 'kidney disease'];
        const hasHighRiskHistory = patientInfo.medicalHistory?.some(condition =>
            highRiskConditions.some(risk => condition.toLowerCase().includes(risk))
        );

        if (hasHighRiskHistory && symptoms.length > 0) {
            newIndicators.push({
                level: 'urgent',
                title: 'High-Risk Patient',
                description: 'Patient has significant medical history - symptoms require prompt evaluation',
                action: 'Contact healthcare provider promptly',
                icon: '⚠️'
            });
        }

        setIndicators(newIndicators);
    }, [patientInfo, symptoms, diagnosis]);

    const getIndicatorClass = (level) => {
        switch (level) {
            case 'critical': return 'indicator-critical';
            case 'urgent': return 'indicator-urgent';
            case 'attention': return 'indicator-attention';
            default: return 'indicator-normal';
        }
    };

    if (indicators.length === 0) {
        return (
            <div className="emergency-indicators-container">
                <div className="indicators-card">
                    <div className="indicators-header">
                        <h3>🚨 Emergency Indicators</h3>
                        <p>Real-time assessment of urgent medical conditions</p>
                    </div>
                    <div className="no-indicators">
                        <div className="safe-icon">✅</div>
                        <h4>No Emergency Indicators</h4>
                        <p>All vital signs and symptoms within normal ranges</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="emergency-indicators-container">
            <div className="indicators-card">
                <div className="indicators-header">
                    <h3>🚨 Emergency Indicators</h3>
                    <p>Real-time assessment of urgent medical conditions</p>
                </div>

                <div className="indicators-list">
                    {indicators.map((indicator, index) => (
                        <div key={index} className={`indicator-item ${getIndicatorClass(indicator.level)}`}>
                            <div className="indicator-icon">
                                {indicator.icon}
                            </div>
                            <div className="indicator-content">
                                <h4 className="indicator-title">{indicator.title}</h4>
                                <p className="indicator-description">{indicator.description}</p>
                                <div className="indicator-action">
                                    <strong>Action Required:</strong> {indicator.action}
                                </div>
                            </div>
                            <div className={`indicator-badge ${indicator.level}`}>
                                {indicator.level.toUpperCase()}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="indicators-footer">
                </div>
            </div>
        </div>
    );
}

export default EmergencyIndicators;
