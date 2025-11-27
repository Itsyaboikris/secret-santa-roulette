import { useState } from 'react';
import './App.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function App() {
  const [participants, setParticipants] = useState([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [wishlist, setWishlist] = useState('');
  const [groupName, setGroupName] = useState('');
  const [exchangeDate, setExchangeDate] = useState('');
  const [exchangeTime, setExchangeTime] = useState('');
  const [budget, setBudget] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [emailError, setEmailError] = useState('');
  const [previewAssignments, setPreviewAssignments] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [enablePreview, setEnablePreview] = useState(true);

  const addParticipant = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setError('Please enter both name and email');
      return;
    }

    // Enhanced email validation
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
    const trimmedEmail = email.trim().toLowerCase();
    
    if (!emailRegex.test(trimmedEmail)) {
      setError('Please enter a valid email address (e.g., name@example.com)');
      setEmailError('Invalid email format');
      return;
    }
    
    // Check for common invalid patterns
    if (trimmedEmail.startsWith('.') || trimmedEmail.startsWith('@') || 
        trimmedEmail.includes('..') || trimmedEmail.endsWith('.')) {
      setError('Please enter a valid email address');
      setEmailError('Invalid email format');
      return;
    }

    // Check for duplicate email
    if (participants.some(p => p.email.toLowerCase() === trimmedEmail)) {
      setError('This email is already added');
      setEmailError('This email is already added');
      return;
    }

    setParticipants([...participants, { 
      name: name.trim(), 
      email: trimmedEmail,
      wishlist: wishlist.trim() || null
    }]);
    setName('');
    setEmail('');
    setWishlist('');
    setError(null);
    setEmailError('');
  };

  const removeParticipant = (index) => {
    setParticipants(participants.filter((_, i) => i !== index));
    setError(null);
    setEmailError('');
  };

  const handleStartSecretSanta = async () => {
    if (participants.length < 2) {
      setError('You need at least 2 participants for Secret Santa');
      return;
    }

    // Validate exchange date is in the future
    if (exchangeDate) {
      const selectedDate = new Date(exchangeDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Reset time to compare dates only
      
      if (selectedDate < today) {
        setError('Exchange date must be in the future');
        return;
      }
    }

    if (enablePreview) {
      // Show preview
      await previewSecretSanta();
    } else {
      // Send directly without preview
      await confirmAndSend(false);
    }
  };

  const previewSecretSanta = async () => {
    setLoading(true);
    setError(null);
    setEmailError('');

    try {
      const response = await fetch(`${API_URL}/api/secret-santa/preview`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          participants,
          groupName: groupName.trim() || null,
          exchangeDate: exchangeDate || null,
          exchangeTime: exchangeTime || null,
          budget: budget.trim() || null
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate preview');
      }

      setPreviewAssignments({
        assignments: data.assignments,
        budget: data.budget
      });
      setShowPreview(true);
    } catch (err) {
      setError(err.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const confirmAndSend = async (usePreviewAssignments = true) => {
    setLoading(true);
    setError(null);
    setShowPreview(false);

    try {
      const response = await fetch(`${API_URL}/api/secret-santa`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          participants,
          assignments: usePreviewAssignments && previewAssignments ? previewAssignments.assignments : undefined, // Send preview assignments if available
          groupName: groupName.trim() || null,
          exchangeDate: exchangeDate || null,
          exchangeTime: exchangeTime || null,
          budget: budget.trim() || null
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create Secret Santa assignments');
      }

      setResult(data);
      setPreviewAssignments(null);
      setParticipants([]); // Clear participants after successful assignment
    } catch (err) {
      setError(err.message || 'An error occurred. Please try again.');
      setShowPreview(true); // Show preview again on error
    } finally {
      setLoading(false);
    }
  };

  const cancelPreview = () => {
    setShowPreview(false);
    setPreviewAssignments(null);
  };

  const reset = () => {
    setParticipants([]);
    setResult(null);
    setError(null);
    setEmailError('');
    setName('');
    setEmail('');
    setWishlist('');
    setBudget('');
    setGroupName('');
    setExchangeDate('');
    setExchangeTime('');
  };

  return (
    <div className="app">
      <div className="container">
        <header>
          <h1>🎅 Secret Santa Roulette 🎄</h1>
          <p className="subtitle">Organize your gift exchange with ease</p>
        </header>

        {!result ? (
          <div className="main-content">
            <div className="form-section">
              <div className="exchange-settings">
                <h3>Exchange Settings</h3>
                <div className="settings-group">
                  <input
                    type="text"
                    placeholder="Group Name (optional) - e.g., Family 2024, Work Team"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    className="input input-group-name"
                  />
                  <input
                    type="text"
                    placeholder="Budget (optional) - e.g., $20-30, $50"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="input input-budget"
                  />
                  <div className="date-time-group">
                    <input
                      type="date"
                      placeholder="Exchange Date"
                      value={exchangeDate}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => {
                        const selectedDate = e.target.value;
                        if (selectedDate) {
                          const date = new Date(selectedDate);
                          const today = new Date();
                          today.setHours(0, 0, 0, 0);
                          
                          if (date < today) {
                            setError('Exchange date must be in the future');
                          } else {
                            setError(null);
                          }
                        }
                        setExchangeDate(selectedDate);
                      }}
                      className="input input-date"
                    />
                    <input
                      type="time"
                      placeholder="Exchange Time"
                      value={exchangeTime}
                      onChange={(e) => setExchangeTime(e.target.value)}
                      className="input input-time"
                    />
                  </div>
                </div>
              </div>
              <h2>Add Participants</h2>
              <form onSubmit={addParticipant} className="participant-form">
                <div className="form-group">
                  <input
                    type="text"
                    id="name"
                    name="name"
                    placeholder="Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="input"
                  />
                  <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      // Real-time email validation
                      const emailValue = e.target.value.trim();
                      if (emailValue && emailValue.length > 0) {
                        const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
                        if (!emailRegex.test(emailValue) && !emailValue.includes('@')) {
                          setEmailError('Please enter a valid email address');
                        } else if (!emailRegex.test(emailValue)) {
                          setEmailError('Invalid email format');
                        } else {
                          setEmailError('');
                        }
                      } else {
                        setEmailError('');
                      }
                    }}
                    onBlur={(e) => {
                      // Validate on blur
                      const emailValue = e.target.value.trim();
                      if (emailValue) {
                        const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
                        if (!emailRegex.test(emailValue)) {
                          setEmailError('Please enter a valid email address');
                        } else if (participants.some(p => p.email.toLowerCase() === emailValue.toLowerCase())) {
                          setEmailError('This email is already added');
                        } else {
                          setEmailError('');
                        }
                      }
                    }}
                    className={`input ${emailError ? 'input-error' : ''}`}
                  />
                </div>
                <div className="form-group-extra">
                  <textarea
                    placeholder="Wish List (optional) - Gift ideas, preferences, etc."
                    value={wishlist}
                    onChange={(e) => setWishlist(e.target.value)}
                    className="input input-wishlist"
                    rows="3"
                  />
                  <button type="submit" className="btn btn-add btn-add-stretch">
                    Add Participant
                  </button>
                </div>
              </form>

              {error && <div className="error-message">{error}</div>}
              {emailError && <div className="error-message email-error">{emailError}</div>}

              {participants.length > 0 && (
                <div className="participants-list">
                  <h3>Participants ({participants.length})</h3>
                  <ul>
                    {participants.map((participant, index) => (
                      <li key={index} className="participant-item">
                        <div className="participant-info">
                          <div>
                            <strong>{participant.name}</strong> - {participant.email}
                          </div>
                          {participant.wishlist && (
                            <div className="participant-wishlist">
                              <span className="wishlist-label">Wish List:</span> {participant.wishlist}
                            </div>
                          )}
                        </div>
                        <button
                          onClick={() => removeParticipant(index)}
                          className="btn-remove"
                          aria-label="Remove participant"
                        >
                          ×
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="preview-toggle">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={enablePreview}
                        onChange={(e) => setEnablePreview(e.target.checked)}
                        className="checkbox-input"
                      />
                      <span>Preview assignments before sending</span>
                    </label>
                  </div>
                  <button
                    onClick={handleStartSecretSanta}
                    disabled={loading || participants.length < 2}
                    className="btn btn-primary"
                  >
                    {loading 
                      ? (enablePreview ? 'Generating Preview...' : 'Sending Emails...')
                      : (enablePreview ? '🎲 Preview Assignments' : '🎲 Start Secret Santa!')
                    }
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="result-section">
            <div className="success-message">
              <h2>✅ Secret Santa Complete!</h2>
              <p>
                {result.success
                  ? 'All emails have been sent successfully!'
                  : 'Assignments created, but some emails failed to send.'}
              </p>
            </div>

            {result.emailResults && (
              <div className="email-results">
                <h3>Email Status</h3>
                <ul className="email-status-list">
                  {result.emailResults.map((emailResult, index) => (
                    <li
                      key={index}
                      className={emailResult.success ? 'success' : 'failed'}
                    >
                      {emailResult.giver}: {emailResult.success ? '✅ Sent' : `❌ Failed: ${emailResult.error}`}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <button onClick={reset} className="btn btn-primary">
              Start New Exchange
            </button>
          </div>
        )}

        {/* Preview Modal */}
        {showPreview && previewAssignments && (
          <div className="modal-overlay" onClick={cancelPreview}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>🎄 Preview Secret Santa Assignments</h2>
                <button className="modal-close" onClick={cancelPreview}>×</button>
              </div>
              <div className="modal-body">
                <p style={{ marginBottom: '20px', color: '#6b7280' }}>
                  Review the assignments below. Click "Confirm & Send Emails" to finalize and send notifications to all participants.
                </p>
                {previewAssignments.budget && (
                  <div className="preview-budget-info">
                    <strong>💰 Budget:</strong> {previewAssignments.budget}
                  </div>
                )}
                <div className="preview-assignments">
                  {previewAssignments.assignments.map((assignment, index) => (
                    <div key={index} className="preview-assignment-item">
                      <div className="preview-giver">
                        <span className="preview-label">Giver:</span>
                        <strong>{assignment.giver}</strong>
                        <span className="preview-email">{assignment.giverEmail}</span>
                      </div>
                      <div className="preview-arrow">→</div>
                      <div className="preview-receiver">
                        <span className="preview-label">Receives:</span>
                        <strong>{assignment.receiver}</strong>
                        <span className="preview-email">{assignment.receiverEmail}</span>
                        {assignment.receiverWishlist && (
                          <div className="preview-wishlist">
                            <span className="preview-wishlist-label">Wish List:</span> {assignment.receiverWishlist}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="modal-footer">
                <button onClick={cancelPreview} className="btn btn-cancel">
                  Cancel
                </button>
                <button onClick={confirmAndSend} className="btn btn-confirm" disabled={loading}>
                  {loading ? 'Sending Emails...' : '✅ Confirm & Send Emails'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
