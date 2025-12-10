import React, { useState } from 'react';
import './MedicalCalculators.css';

function MedicalCalculators() {
    const [calculators, setCalculators] = useState({
        // Cardiovascular Risk Assessment
        cvRisk: {
            age: '',
            gender: '',
            systolicBP: '',
            diastolicBP: '',
            cholesterol: '',
            hdl: '',
            smoker: false,
            diabetic: false,
            result: null
        },
        // GFR Calculator (Kidney Function)
        gfr: {
            creatinine: '',
            age: '',
            gender: '',
            race: '',
            result: null
        },
        // A-a Gradient (Respiratory)
        aaGradient: {
            paO2: '',
            paCO2: '',
            fio2: '0.21',
            result: null
        },
        // APACHE II Score
        apache2: {
            age: '',
            temperature: '',
            heartRate: '',
            respiratoryRate: '',
            fio2: '',
            paO2: '',
            arterialPH: '',
            serumSodium: '',
            serumPotassium: '',
            serumCreatinine: '',
            hematocrit: '',
            wbc: '',
            glasgowComaScore: '',
            result: null
        }
    });

    const calculateCVRisk = () => {
        const { age, gender, systolicBP, diastolicBP, cholesterol, hdl, smoker, diabetic } = calculators.cvRisk;

        if (!age || !gender || !systolicBP || !diastolicBP || !cholesterol || !hdl) {
            return null;
        }

        // Simplified Framingham Risk Score calculation
        let score = 0;

        // Age points
        if (gender === 'male') {
            if (age >= 20 && age <= 34) score += 0;
            else if (age <= 39) score += 4;
            else if (age <= 44) score += 7;
            else if (age <= 49) score += 9;
            else if (age <= 54) score += 11;
            else if (age <= 59) score += 13;
            else if (age <= 64) score += 15;
            else if (age <= 69) score += 17;
            else score += 19;
        } else {
            if (age >= 20 && age <= 34) score += 0;
            else if (age <= 39) score += 3;
            else if (age <= 44) score += 6;
            else if (age <= 49) score += 8;
            else if (age <= 54) score += 10;
            else if (age <= 59) score += 12;
            else if (age <= 64) score += 14;
            else if (age <= 69) score += 16;
            else score += 18;
        }

        // Cholesterol points
        if (cholesterol < 160) score += 0;
        else if (cholesterol <= 199) score += 1;
        else if (cholesterol <= 239) score += 2;
        else if (cholesterol <= 279) score += 3;
        else score += 4;

        // HDL points
        if (hdl >= 60) score -= 2;
        else if (hdl >= 50) score -= 1;
        else if (hdl >= 40) score += 0;
        else score += 1;

        // Blood pressure points
        if (systolicBP < 120 && diastolicBP < 80) score += 0;
        else if (systolicBP <= 129 && diastolicBP < 85) score += 1;
        else if (systolicBP <= 139 && diastolicBP < 90) score += 2;
        else if (systolicBP <= 159 && diastolicBP < 95) score += 3;
        else score += 4;

        // Smoking points
        if (smoker) score += 2;

        // Diabetes points
        if (diabetic) score += 2;

        // Convert score to risk percentage
        let risk = 0;
        if (gender === 'male') {
            if (score <= 0) risk = 1;
            else if (score <= 4) risk = 2;
            else if (score <= 6) risk = 3;
            else if (score <= 8) risk = 4;
            else if (score <= 10) risk = 6;
            else if (score <= 12) risk = 8;
            else if (score <= 14) risk = 10;
            else if (score <= 16) risk = 12;
            else if (score <= 18) risk = 16;
            else if (score <= 20) risk = 20;
            else if (score <= 22) risk = 25;
            else risk = 30;
        } else {
            if (score <= 8) risk = 1;
            else if (score <= 11) risk = 2;
            else if (score <= 13) risk = 3;
            else if (score <= 15) risk = 4;
            else if (score <= 17) risk = 6;
            else if (score <= 19) risk = 8;
            else if (score <= 21) risk = 11;
            else if (score <= 23) risk = 14;
            else if (score <= 25) risk = 17;
            else risk = 22;
        }

        return { score, risk, level: risk < 5 ? 'Low' : risk < 10 ? 'Moderate' : 'High' };
    };

    const calculateGFR = () => {
        const { creatinine, age, gender, race } = calculators.gfr;

        if (!creatinine || !age || !gender) return null;

        // CKD-EPI formula
        const k = gender === 'female' ? 0.7 : 0.9;
        const alpha = gender === 'female' ? -0.329 : -0.411;
        const raceFactor = race === 'black' ? 1.159 : 1.0;

        const creatinine_mg_dL = creatinine / 88.4; // Convert to mg/dL
        const min_creatinine_k = Math.min(creatinine_mg_dL / k, 1);
        const max_creatinine_k = Math.max(creatinine_mg_dL / k, 1);

        const gfr = 141 * Math.pow(min_creatinine_k, alpha) * Math.pow(max_creatinine_k, -1.209) *
                   Math.pow(0.993, age) * raceFactor;

        let stage = '';
        if (gfr >= 90) stage = 'Normal';
        else if (gfr >= 60) stage = 'Stage 2';
        else if (gfr >= 45) stage = 'Stage 3A';
        else if (gfr >= 30) stage = 'Stage 3B';
        else if (gfr >= 15) stage = 'Stage 4';
        else stage = 'Stage 5';

        return { gfr: Math.round(gfr), stage };
    };

    const calculateAAGradient = () => {
        const { paO2, paCO2, fio2 } = calculators.aaGradient;

        if (!paO2 || !paCO2 || !fio2) return null;

        // Alveolar oxygen equation: PAO2 = FiO2 * (760 - 47) - (PaCO2 / 0.8)
        const pao2 = (parseFloat(fio2) * (760 - 47)) - (parseFloat(paCO2) / 0.8);
        const gradient = pao2 - parseFloat(paO2);

        let interpretation = '';
        if (gradient < 10) interpretation = 'Normal';
        else if (gradient < 20) interpretation = 'Mild abnormality';
        else if (gradient < 30) interpretation = 'Moderate abnormality';
        else interpretation = 'Severe abnormality';

        return { pao2: Math.round(pao2), gradient: Math.round(gradient), interpretation };
    };

    const updateCalculator = (calculatorName, field, value) => {
        setCalculators(prev => ({
            ...prev,
            [calculatorName]: {
                ...prev[calculatorName],
                [field]: value,
                result: null
            }
        }));
    };

    const runCalculation = (calculatorName) => {
        let result = null;

        switch (calculatorName) {
            case 'cvRisk':
                result = calculateCVRisk();
                break;
            case 'gfr':
                result = calculateGFR();
                break;
            case 'aaGradient':
                result = calculateAAGradient();
                break;
            default:
                return;
        }

        setCalculators(prev => ({
            ...prev,
            [calculatorName]: {
                ...prev[calculatorName],
                result
            }
        }));
    };

    return (
        <div className="medical-calculators-container">
            <div className="calculators-card">
                <div className="calculators-header">
                    <h3>🧮 Medical Calculators</h3>
                    <p>Professional diagnostic calculation tools</p>
                </div>

                <div className="calculators-grid">
                    {/* Cardiovascular Risk Assessment */}
                    <div className="calculator-section">
                        <h4>❤️ Cardiovascular Risk Assessment</h4>
                        <div className="calculator-inputs">
                            <div className="input-row">
                                <input
                                    type="number"
                                    placeholder="Age"
                                    value={calculators.cvRisk.age}
                                    onChange={(e) => updateCalculator('cvRisk', 'age', e.target.value)}
                                />
                                <select
                                    value={calculators.cvRisk.gender}
                                    onChange={(e) => updateCalculator('cvRisk', 'gender', e.target.value)}
                                >
                                    <option value="">Gender</option>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                </select>
                            </div>
                            <div className="input-row">
                                <input
                                    type="number"
                                    placeholder="Systolic BP"
                                    value={calculators.cvRisk.systolicBP}
                                    onChange={(e) => updateCalculator('cvRisk', 'systolicBP', e.target.value)}
                                />
                                <input
                                    type="number"
                                    placeholder="Diastolic BP"
                                    value={calculators.cvRisk.diastolicBP}
                                    onChange={(e) => updateCalculator('cvRisk', 'diastolicBP', e.target.value)}
                                />
                            </div>
                            <div className="input-row">
                                <input
                                    type="number"
                                    placeholder="Total Cholesterol"
                                    value={calculators.cvRisk.cholesterol}
                                    onChange={(e) => updateCalculator('cvRisk', 'cholesterol', e.target.value)}
                                />
                                <input
                                    type="number"
                                    placeholder="HDL Cholesterol"
                                    value={calculators.cvRisk.hdl}
                                    onChange={(e) => updateCalculator('cvRisk', 'hdl', e.target.value)}
                                />
                            </div>
                            <div className="checkbox-row">
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={calculators.cvRisk.smoker}
                                        onChange={(e) => updateCalculator('cvRisk', 'smoker', e.target.checked)}
                                    />
                                    Smoker
                                </label>
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={calculators.cvRisk.diabetic}
                                        onChange={(e) => updateCalculator('cvRisk', 'diabetic', e.target.checked)}
                                    />
                                    Diabetic
                                </label>
                            </div>
                            <button
                                className="calculate-btn"
                                onClick={() => runCalculation('cvRisk')}
                            >
                                Calculate Risk
                            </button>
                        </div>
                        {calculators.cvRisk.result && (
                            <div className="calculator-result">
                                <h5>10-Year CVD Risk:</h5>
                                <div className={`risk-score ${calculators.cvRisk.result.level.toLowerCase()}`}>
                                    {calculators.cvRisk.result.risk}% ({calculators.cvRisk.result.level})
                                </div>
                            </div>
                        )}
                    </div>

                    {/* GFR Calculator */}
                    <div className="calculator-section">
                        <h4>🫘 GFR Calculator (Kidney Function)</h4>
                        <div className="calculator-inputs">
                            <div className="input-row">
                                <input
                                    type="number"
                                    placeholder="Creatinine (μmol/L)"
                                    value={calculators.gfr.creatinine}
                                    onChange={(e) => updateCalculator('gfr', 'creatinine', e.target.value)}
                                />
                                <input
                                    type="number"
                                    placeholder="Age"
                                    value={calculators.gfr.age}
                                    onChange={(e) => updateCalculator('gfr', 'age', e.target.value)}
                                />
                            </div>
                            <div className="input-row">
                                <select
                                    value={calculators.gfr.gender}
                                    onChange={(e) => updateCalculator('gfr', 'gender', e.target.value)}
                                >
                                    <option value="">Gender</option>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                </select>
                                <select
                                    value={calculators.gfr.race}
                                    onChange={(e) => updateCalculator('gfr', 'race', e.target.value)}
                                >
                                    <option value="">Race</option>
                                    <option value="white">White</option>
                                    <option value="black">Black</option>
                                    <option value="asian">Asian</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                            <button
                                className="calculate-btn"
                                onClick={() => runCalculation('gfr')}
                            >
                                Calculate GFR
                            </button>
                        </div>
                        {calculators.gfr.result && (
                            <div className="calculator-result">
                                <h5>eGFR:</h5>
                                <div className="gfr-score">
                                    {calculators.gfr.result.gfr} mL/min/1.73m² ({calculators.gfr.result.stage})
                                </div>
                            </div>
                        )}
                    </div>

                    {/* A-a Gradient Calculator */}
                    <div className="calculator-section">
                        <h4>🫁 A-a Gradient (Respiratory)</h4>
                        <div className="calculator-inputs">
                            <div className="input-row">
                                <input
                                    type="number"
                                    placeholder="PaO2 (mmHg)"
                                    value={calculators.aaGradient.paO2}
                                    onChange={(e) => updateCalculator('aaGradient', 'paO2', e.target.value)}
                                />
                                <input
                                    type="number"
                                    placeholder="PaCO2 (mmHg)"
                                    value={calculators.aaGradient.paCO2}
                                    onChange={(e) => updateCalculator('aaGradient', 'paCO2', e.target.value)}
                                />
                            </div>
                            <div className="input-row">
                                <input
                                    type="number"
                                    step="0.01"
                                    placeholder="FiO2 (0.21-1.0)"
                                    value={calculators.aaGradient.fio2}
                                    onChange={(e) => updateCalculator('aaGradient', 'fio2', e.target.value)}
                                />
                            </div>
                            <button
                                className="calculate-btn"
                                onClick={() => runCalculation('aaGradient')}
                            >
                                Calculate A-a Gradient
                            </button>
                        </div>
                        {calculators.aaGradient.result && (
                            <div className="calculator-result">
                                <h5>A-a Gradient:</h5>
                                <div className="gradient-score">
                                    {calculators.aaGradient.result.gradient} mmHg ({calculators.aaGradient.result.interpretation})
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default MedicalCalculators;





