import React, { useState, useEffect, useRef } from 'react';
import './ResultsDisplay.css';

function ResultsDisplay({ diagnosis }) {
  const [activeTab, setActiveTab] = useState('hybrid');
  const resultsRef = useRef(null);

  const { diagnosis: diag, symptoms_count } = diagnosis;
  const { hybrid_results, ke_results, ml_results, top_disease, disease_info } = diag;

  // Scroll into view when component mounts
  useEffect(() => {
    if (resultsRef.current) {
      setTimeout(() => {
        resultsRef.current.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'start',
          inline: 'nearest'
        });
      }, 50);
    }
  }, [diagnosis]);

  return (
    <div className="results-container" ref={resultsRef}>
      <div className="results-card">
        <div className="results-header">
          <h2>Diagnosis Results</h2>
          <p className="symptoms-count">Analyzed {symptoms_count} symptom{symptoms_count !== 1 ? 's' : ''} • Intelligent Analysis</p>
        </div>

        {/* Tabs */}
        <div className="tabs">
          <button
            className={`tab ${activeTab === 'hybrid' ? 'active' : ''}`}
            onClick={() => setActiveTab('hybrid')}
          >
            Hybrid Results
          </button>
          <button
            className={`tab ${activeTab === 'ke' ? 'active' : ''}`}
            onClick={() => setActiveTab('ke')}
          >
            Rule-Based (KE)
          </button>
          <button
            className={`tab ${activeTab === 'ml' ? 'active' : ''}`}
            onClick={() => setActiveTab('ml')}
          >
            Machine Learning
          </button>
        </div>

        {/* Results Content */}
        <div className="results-content">
          {activeTab === 'hybrid' && (
            <div className="results-list">
              <h3>Top 5 Diagnoses (Combined)</h3>
              {hybrid_results.map((result, index) => (
                <div key={index} className="result-item">
                  <div className="result-header-item">
                    <span className="rank">#{index + 1}</span>
                    <span className="disease-name">{result.disease}</span>
                    <span className="score">{Math.round(result.score * 100)}%</span>
                  </div>
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${result.score * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'ke' && (
            <div className="results-list">
              <h3>Rule-Based Diagnosis</h3>
              {ke_results.length > 0 ? (
                ke_results.map((result, index) => (
                  <div key={index} className="result-item">
                    <div className="result-header-item">
                      <span className="rank">#{index + 1}</span>
                      <span className="disease-name">{result.disease}</span>
                      <span className="score">{Math.round(result.confidence * 100)}%</span>
                    </div>
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{ width: `${result.confidence * 100}%` }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <p className="no-results">No matching rules found</p>
              )}
            </div>
          )}

          {activeTab === 'ml' && (
            <div className="results-list">
              <h3>Machine Learning Predictions</h3>
              {ml_results.map((result, index) => (
                <div key={index} className="result-item">
                  <div className="result-header-item">
                    <span className="rank">#{index + 1}</span>
                    <span className="disease-name">{result.disease}</span>
                    <span className="score">{Math.round(result.probability * 100)}%</span>
                  </div>
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${result.probability * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Disease Information */}
        {top_disease && disease_info && (
          <div className="disease-info">
            <h3>Primary Diagnosis: {top_disease}</h3>
            {disease_info.description && (
              <div className="info-section">
                <h4>Description</h4>
                <p>{disease_info.description}</p>
              </div>
            )}
            {disease_info.precautions && disease_info.precautions.length > 0 && (
              <div className="info-section">
                <h4>Precautions</h4>
                <ul>
                  {disease_info.precautions.map((precaution, index) => (
                    <li key={index}>{precaution}</li>
                  ))}
                </ul>
              </div>
            )}
            {disease_info.symptoms && disease_info.symptoms.length > 0 && (
              <div className="info-section">
                <h4>Associated Symptoms</h4>
                <div className="symptom-list">
                  {disease_info.symptoms.map((symptom, index) => (
                    <span key={index} className="symptom-badge">
                      {symptom.replace(/_/g, ' ')}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="disclaimer">
          <p><strong>Disclaimer:</strong> This is a preliminary diagnosis tool for educational purposes only. 
          Always consult with qualified medical professionals for accurate diagnosis and treatment.</p>
        </div>
      </div>
    </div>
  );
}

export default ResultsDisplay;

