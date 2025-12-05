import React, { useState, useEffect } from 'react';
import './DiagnosisForm.css';

function DiagnosisForm({ availableSymptoms, onDiagnose, loading, xrayFile, onSymptomsChange }) {
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    if (onSymptomsChange) {
      onSymptomsChange(selectedSymptoms);
    }
  }, [selectedSymptoms, onSymptomsChange]);

  const filteredSymptoms = availableSymptoms.filter(symptom =>
    symptom.toLowerCase().includes(searchTerm.toLowerCase()) &&
    !selectedSymptoms.includes(symptom)
  );

  const handleAddSymptom = (symptom) => {
    if (symptom && !selectedSymptoms.includes(symptom)) {
      setSelectedSymptoms([...selectedSymptoms, symptom]);
      setSearchTerm('');
    }
  };

  const handleRemoveSymptom = (symptom) => {
    setSelectedSymptoms(selectedSymptoms.filter(s => s !== symptom));
  };

  const handleInputSubmit = (e) => {
    e.preventDefault();
    const symptoms = inputValue
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);
    
    symptoms.forEach(symptom => {
      if (!selectedSymptoms.includes(symptom)) {
        setSelectedSymptoms(prev => [...prev, symptom]);
      }
    });
    
    setInputValue('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedSymptoms.length > 0 || xrayFile) {
      onDiagnose(selectedSymptoms, xrayFile);
    }
  };

  return (
    <div className="diagnosis-form-container">
      <div className="form-card">
        <h2>Enter Patient Symptoms</h2>
        <p className="form-description">
          Select symptoms from the list or type them manually (comma-separated). The system will analyze and provide accurate diagnosis predictions.
        </p>

        {/* Manual Input */}
        <form onSubmit={handleInputSubmit} className="input-form">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Type symptoms separated by commas (e.g., cough, fever, chest pain)"
            className="symptom-input"
          />
          <button type="submit" className="add-btn">Add Symptoms</button>
        </form>

        {/* Search and Select */}
        {availableSymptoms.length > 0 && (
          <div className="symptom-selector">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search symptoms..."
              className="search-input"
            />
            {searchTerm && filteredSymptoms.length > 0 && (
              <div className="symptom-dropdown">
                {filteredSymptoms.slice(0, 10).map((symptom, index) => (
                  <div
                    key={index}
                    className="symptom-option"
                    onClick={() => handleAddSymptom(symptom)}
                  >
                    {symptom.replace(/_/g, ' ')}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Selected Symptoms */}
        {selectedSymptoms.length > 0 && (
          <div className="selected-symptoms">
            <h3>Selected Symptoms ({selectedSymptoms.length})</h3>
            <div className="symptom-tags">
              {selectedSymptoms.map((symptom, index) => (
                <span key={index} className="symptom-tag">
                  {symptom.replace(/_/g, ' ')}
                  <button
                    type="button"
                    onClick={() => handleRemoveSymptom(symptom)}
                    className="remove-btn"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
          disabled={selectedSymptoms.length === 0 || loading}
          className="submit-btn"
        >
          {loading ? 'Analyzing...' : selectedSymptoms.length > 0 ? `Get Diagnosis (${selectedSymptoms.length} symptom${selectedSymptoms.length !== 1 ? 's' : ''})` : 'Get Diagnosis'}
        </button>
      </div>
    </div>
  );
}

export default DiagnosisForm;

