import React, { useState } from 'react';
import { User, Activity, FileText, LogIn, UserPlus, Edit, Search } from 'lucide-react';

const API_BASE_URL = 'http://localhost:8081';

export default function App() {
  const [currentView, setCurrentView] = useState('home');
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({});
  const [medicalHistory, setMedicalHistory] = useState(null);
  const [message, setMessage] = useState({ text: '', type: '' });

  const showMessage = (text, type = 'info') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 5000);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(
        `${API_BASE_URL}/user/login?userName=${formData.userName}&password=${formData.password}`
      );
      const data = await response.json();
      if (response.ok) {
        setUser(data);
        showMessage('Login successful!', 'success');
        setCurrentView('dashboard');
      } else {
        showMessage(data.msg || 'Login failed', 'error');
      }
    } catch (error) {
      showMessage('Error connecting to server', 'error');
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_BASE_URL}/user/signUp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      if (response.ok) {
        showMessage('Account created successfully! Please login.', 'success');
        setCurrentView('login');
        setFormData({});
      } else {
        showMessage(data.msg || 'Signup failed', 'error');
      }
    } catch (error) {
      showMessage('Error connecting to server', 'error');
    }
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(
        `${API_BASE_URL}/user/updateUserData?id=${user.userId}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        }
      );
      if (response.ok) {
        showMessage('Profile updated successfully!', 'success');
        const updatedUser = await fetchPersonalInfo(user.userId);
        setUser(updatedUser);
        setCurrentView('dashboard');
      } else {
        showMessage('Update failed', 'error');
      }
    } catch (error) {
      showMessage('Error connecting to server', 'error');
    }
  };

  const fetchPersonalInfo = async (userId) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/user/getPersonalInfo?id=${userId}`
      );
      return await response.json();
    } catch (error) {
      showMessage('Error fetching user info', 'error');
      return null;
    }
  };

  const fetchMedicalHistory = async (healthCardNo, userName) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/chc/getPatientMedicalHistory?healthCardNo=${healthCardNo}&userName=${userName}`
      );
      const data = await response.json();
      setMedicalHistory(data);
      setCurrentView('medicalHistory');
    } catch (error) {
      showMessage('Error fetching medical history', 'error');
    }
  };

  const handleCreateMedicineRecord = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(
        `${API_BASE_URL}/doctor/createMedicineRecord?userName=${formData.patientUserName}&healthCardNo=${formData.patientHealthCard}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            doctorRegNo: user.doctorRegiNo,
            medicineInfoEntities: formData.medicines || [],
            patientEntity: {
              age: formData.age,
              weight: formData.weight,
              bloodPressure: formData.bloodPressure
            }
          })
        }
      );
      if (response.ok) {
        showMessage('Medical record created successfully!', 'success');
        setFormData({});
        setCurrentView('dashboard');
      } else {
        showMessage('Failed to create record', 'error');
      }
    } catch (error) {
      showMessage('Error connecting to server', 'error');
    }
  };

  // --------- New: downloadMedicalHistory (generates HTML & downloads) ----------
  const downloadMedicalHistory = () => {
    if (!medicalHistory) {
      showMessage('No medical history to download', 'error');
      return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Medical History - ${medicalHistory.patientEntity?.userName || 'Patient'}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; }
          .header { text-align: center; border-bottom: 3px solid #2563eb; padding-bottom: 20px; margin-bottom: 30px; }
          .header h1 { color: #2563eb; margin: 0; }
          .patient-info { background: #f3f4f6; padding: 20px; border-radius: 8px; margin-bottom: 30px; }
          .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-top: 15px; }
          .info-item { padding: 8px 0; }
          .info-item strong { color: #374151; }
          .record { border: 2px solid #e5e7eb; padding: 20px; margin-bottom: 20px; border-radius: 8px; }
          .record-header { background: #2563eb; color: white; padding: 15px; margin: -20px -20px 20px -20px; border-radius: 6px 6px 0 0; }
          .medicine { background: #f9fafb; padding: 15px; margin: 10px 0; border-left: 4px solid #2563eb; }
          .medicine-name { font-weight: bold; font-size: 16px; color: #1f2937; margin-bottom: 8px; }
          .dosage { color: #059669; margin: 5px 0; }
          .remark { color: #6b7280; font-style: italic; margin-top: 5px; }
          .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 2px solid #e5e7eb; color: #6b7280; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>📋 Medical History Report</h1>
          <p>Centralized Health Card System</p>
        </div>

        <div class="patient-info">
          <h2>Patient Information</h2>
          <div class="info-grid">
            <div class="info-item"><strong>Name:</strong> ${medicalHistory.patientEntity?.userName || 'N/A'}</div>
            <div class="info-item"><strong>Health Card No:</strong> ${medicalHistory.patientEntity?.healthCardNo || 'N/A'}</div>
            <div class="info-item"><strong>Age:</strong> ${medicalHistory.patientEntity?.age || 'N/A'} years</div>
            <div class="info-item"><strong>Gender:</strong> ${medicalHistory.patientEntity?.gender || 'N/A'}</div>
            <div class="info-item"><strong>Weight:</strong> ${medicalHistory.patientEntity?.weight || 'N/A'} kg</div>
            <div class="info-item"><strong>Blood Pressure:</strong> ${medicalHistory.patientEntity?.bloodPressure || 'N/A'}</div>
          </div>
        </div>

        <h2>Medical Records</h2>
        ${medicalHistory.medicalRecordResponseDTOList?.length ? medicalHistory.medicalRecordResponseDTOList.map(record => `
          <div class="record">
            <div class="record-header">
              <div><strong>Record ID:</strong> ${record.medicalRecordId || 'N/A'}</div>
              <div><strong>Date:</strong> ${record.createdDate || 'N/A'}</div>
              <div><strong>Doctor Registration No:</strong> ${record.doctorRegNo || 'N/A'}</div>
            </div>
            
            <h3>Prescribed Medicines:</h3>
            ${record.medicineInfoEntities?.length ? record.medicineInfoEntities.map(med => `
              <div class="medicine">
                <div class="medicine-name">💊 ${med.medicineName || 'N/A'}</div>
                <div class="dosage">
                  <strong>Dosage:</strong> 
                  ${med.dosageEntity?.morning ? '🌅 Morning ' : ''}
                  ${med.dosageEntity?.afternoon ? '☀️ Afternoon ' : ''}
                  ${med.dosageEntity?.night ? '🌙 Night' : ''}
                </div>
                <div><strong>Duration:</strong> ${med.days || 'N/A'} days</div>
                ${med.remark ? `<div class="remark">Note: ${med.remark}</div>` : ''}
              </div>
            `).join('') : '<p>No medicines prescribed</p>'}
          </div>
        `).join('') : '<p>No medical records found</p>'}

        <div class="footer">
          <p>Generated on ${new Date().toLocaleString()}</p>
          <p>This is a confidential medical document</p>
        </div>
      </body>
      </html>
    `;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeName = (medicalHistory.patientEntity?.userName || 'Patient').replace(/\s+/g, '_').replace(/[^\w_-]/g, '');
    a.href = url;
    a.download = `Medical_History_${safeName}_${new Date().toISOString().split('T')[0]}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showMessage('Medical history downloaded successfully!', 'success');
  };
  // -------------------------------------------------------------------------

  const renderHome = () => (
    <div className="home-container">
      <div className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">Centralized Health Card System</h1>
          <p className="hero-subtitle">
            Your complete health records, accessible anytime, anywhere
          </p>
          <div className="hero-buttons">
            <button className="btn btn-primary" onClick={() => setCurrentView('login')}>
              <LogIn size={20} /> Login
            </button>
            <button className="btn btn-secondary" onClick={() => setCurrentView('signup')}>
              <UserPlus size={20} /> Sign Up
            </button>
          </div>
        </div>
      </div>

      <div className="features-section">
        <div className="feature-card">
          <Activity size={48} />
          <h3>Track Health Records</h3>
          <p>Access your complete medical history in one place</p>
        </div>
        <div className="feature-card">
          <FileText size={48} />
          <h3>Digital Prescriptions</h3>
          <p>Get and store prescriptions digitally</p>
        </div>
        <div className="feature-card">
          <User size={48} />
          <h3>Secure & Private</h3>
          <p>Your health data is encrypted and secure</p>
        </div>
      </div>
    </div>
  );

  const renderLogin = () => (
    <div className="form-container">
      <div className="form-card">
        <h2>Login to Your Account</h2>
        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              required
              value={formData.userName || ''}
              onChange={(e) => setFormData({...formData, userName: e.target.value})}
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              required
              value={formData.password || ''}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
            />
          </div>
          <button type="submit" className="btn btn-primary btn-full">Login</button>
          <p className="form-link">
            Don't have an account? 
            <span onClick={() => setCurrentView('signup')}> Sign up here</span>
          </p>
        </form>
      </div>
    </div>
  );

  const renderSignUp = () => (
    <div className="form-container">
      <div className="form-card large">
        <h2>Create New Account</h2>
        <form onSubmit={handleSignUp}>
          <div className="form-row">
            <div className="form-group">
              <label>Username *</label>
              <input
                type="text"
                required
                value={formData.userName || ''}
                onChange={(e) => setFormData({...formData, userName: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label>Email *</label>
              <input
                type="email"
                required
                value={formData.email || ''}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>First Name *</label>
              <input
                type="text"
                required
                value={formData.firstName || ''}
                onChange={(e) => setFormData({...formData, firstName: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label>Last Name *</label>
              <input
                type="text"
                required
                value={formData.lastName || ''}
                onChange={(e) => setFormData({...formData, lastName: e.target.value})}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Password *</label>
              <input
                type="password"
                required
                value={formData.password || ''}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label>Contact Number *</label>
              <input
                type="number"
                required
                value={formData.contactNo || ''}
                onChange={(e) => setFormData({...formData, contactNo: parseInt(e.target.value)})}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Date of Birth *</label>
              <input
                type="date"
                required
                value={formData.dob || ''}
                onChange={(e) => setFormData({...formData, dob: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label>Gender *</label>
              <select
                required
                value={formData.gender || ''}
                onChange={(e) => setFormData({...formData, gender: e.target.value})}
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Blood Group</label>
              <select
                value={formData.bloodGroup || ''}
                onChange={(e) => setFormData({...formData, bloodGroup: e.target.value})}
              >
                <option value="">Select Blood Group</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>
            <div className="form-group">
              <label>Role *</label>
              <select
                required
                value={formData.role || ''}
                onChange={(e) => setFormData({...formData, role: e.target.value})}
              >
                <option value="">Select Role</option>
                <option value="PATIENT">Patient</option>
                <option value="DOCTOR">Doctor</option>
                <option value="CHEMIST">Chemist</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Address</label>
            <textarea
              rows="3"
              value={formData.address || ''}
              onChange={(e) => setFormData({...formData, address: e.target.value})}
            />
          </div>

          {formData.role === 'DOCTOR' && (
            <div className="form-group">
              <label>Doctor Registration Number *</label>
              <input
                type="number"
                required
                value={formData.doctorRegiNo || ''}
                onChange={(e) => setFormData({...formData, doctorRegiNo: parseInt(e.target.value)})}
              />
            </div>
          )}

          {formData.role === 'CHEMIST' && (
            <div className="form-group">
              <label>Chemist Registration Number *</label>
              <input
                type="number"
                required
                value={formData.chemistRegiNo || ''}
                onChange={(e) => setFormData({...formData, chemistRegiNo: parseInt(e.target.value)})}
              />
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-full">Sign Up</button>
          <p className="form-link">
            Already have an account? 
            <span onClick={() => setCurrentView('login')}> Login here</span>
          </p>
        </form>
      </div>
    </div>
  );

  const renderDashboard = () => (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h2>Welcome, {user?.firstName} {user?.lastName}</h2>
        <button className="btn btn-danger" onClick={() => { setUser(null); setCurrentView('home'); }}>
          Logout
        </button>
      </div>

      <div className="dashboard-cards">
        <div className="info-card">
          <h3><User size={24} /> Personal Information</h3>
          <div className="info-grid">
            <div><strong>Username:</strong> {user?.userName}</div>
            <div><strong>Email:</strong> {user?.email}</div>
            <div><strong>Contact:</strong> {user?.contactNo}</div>
            <div><strong>DOB:</strong> {user?.dob}</div>
            <div><strong>Gender:</strong> {user?.gender}</div>
            <div><strong>Blood Group:</strong> {user?.bloodGroup}</div>
            <div><strong>Health Card:</strong> {user?.healthCardNo}</div>
            <div><strong>Role:</strong> {user?.role}</div>
          </div>
          <button 
            className="btn btn-secondary mt-20"
            onClick={() => {
              setFormData(user || {});
              setCurrentView('editProfile');
            }}
          >
            <Edit size={18} /> Edit Profile
          </button>
        </div>

        {user?.role === 'PATIENT' && (
          <div className="action-card">
            <h3><FileText size={24} /> Medical History</h3>
            <p>View your complete medical records and prescriptions</p>
            <button 
              className="btn btn-primary"
              onClick={() => fetchMedicalHistory(user.healthCardNo, user.userName)}
            >
              <Search size={18} /> View Medical History
            </button>
          </div>
        )}

        {user?.role === 'DOCTOR' && (
          <div className="action-card">
            <h3><FileText size={24} /> Create Prescription</h3>
            <p>Create medical records and prescriptions for patients</p>
            <button 
              className="btn btn-primary"
              onClick={() => {
                setFormData({ medicines: [{ medicineName: '', days: 1, remark: '', dosageEntity: { morning: false, afternoon: false, night: false } }] });
                setCurrentView('createRecord');
              }}
            >
              Create New Record
            </button>
          </div>
        )}
      </div>
    </div>
  );

  const renderEditProfile = () => (
    <div className="form-container">
      <div className="form-card large">
        <h2>Edit Profile</h2>
        <form onSubmit={handleUpdateUser}>
          <div className="form-row">
            <div className="form-group">
              <label>First Name</label>
              <input
                type="text"
                value={formData.firstName || ''}
                onChange={(e) => setFormData({...formData, firstName: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label>Last Name</label>
              <input
                type="text"
                value={formData.lastName || ''}
                onChange={(e) => setFormData({...formData, lastName: e.target.value})}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={formData.email || ''}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label>Contact Number</label>
              <input
                type="number"
                value={formData.contactNo || ''}
                onChange={(e) => setFormData({...formData, contactNo: parseInt(e.target.value)})}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Address</label>
            <textarea
              rows="3"
              value={formData.address || ''}
              onChange={(e) => setFormData({...formData, address: e.target.value})}
            />
          </div>

          <div className="form-buttons">
            <button type="submit" className="btn btn-primary">Save Changes</button>
            <button 
              type="button" 
              className="btn btn-secondary"
              onClick={() => setCurrentView('dashboard')}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  const renderCreateRecord = () => (
    <div className="form-container">
      <div className="form-card large">
        <h2>Create Medical Record</h2>
        <form onSubmit={handleCreateMedicineRecord}>
          <div className="form-row">
            <div className="form-group">
              <label>Patient Username *</label>
              <input
                type="text"
                required
                value={formData.patientUserName || ''}
                onChange={(e) => setFormData({...formData, patientUserName: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label>Patient Health Card No *</label>
              <input
                type="number"
                required
                value={formData.patientHealthCard || ''}
                onChange={(e) => setFormData({...formData, patientHealthCard: parseInt(e.target.value)})}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Age *</label>
              <input
                type="number"
                required
                value={formData.age || ''}
                onChange={(e) => setFormData({...formData, age: parseInt(e.target.value)})}
              />
            </div>
            <div className="form-group">
              <label>Weight (kg) *</label>
              <input
                type="number"
                required
                value={formData.weight || ''}
                onChange={(e) => setFormData({...formData, weight: parseInt(e.target.value)})}
              />
            </div>
            <div className="form-group">
              <label>Blood Pressure *</label>
              <input
                type="text"
                required
                placeholder="120/80"
                value={formData.bloodPressure || ''}
                onChange={(e) => setFormData({...formData, bloodPressure: e.target.value})}
              />
            </div>
          </div>

          <h3>Medicines</h3>
          {(formData.medicines || []).map((medicine, index) => (
            <div key={index} className="medicine-section">
              <div className="form-group">
                <label>Medicine Name *</label>
                <input
                  type="text"
                  required
                  value={medicine.medicineName || ''}
                  onChange={(e) => {
                    const newMeds = [...formData.medicines];
                    newMeds[index].medicineName = e.target.value;
                    setFormData({...formData, medicines: newMeds});
                  }}
                />
              </div>

              <div className="dosage-group">
                <label>Dosage:</label>
                <div className="checkbox-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={medicine.dosageEntity?.morning || false}
                      onChange={(e) => {
                        const newMeds = [...formData.medicines];
                        newMeds[index].dosageEntity = {...newMeds[index].dosageEntity, morning: e.target.checked};
                        setFormData({...formData, medicines: newMeds});
                      }}
                    />
                    Morning
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={medicine.dosageEntity?.afternoon || false}
                      onChange={(e) => {
                        const newMeds = [...formData.medicines];
                        newMeds[index].dosageEntity = {...newMeds[index].dosageEntity, afternoon: e.target.checked};
                        setFormData({...formData, medicines: newMeds});
                      }}
                    />
                    Afternoon
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={medicine.dosageEntity?.night || false}
                      onChange={(e) => {
                        const newMeds = [...formData.medicines];
                        newMeds[index].dosageEntity = {...newMeds[index].dosageEntity, night: e.target.checked};
                        setFormData({...formData, medicines: newMeds});
                      }}
                    />
                    Night
                  </label>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Days *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={medicine.days || 1}
                    onChange={(e) => {
                      const newMeds = [...formData.medicines];
                      newMeds[index].days = parseInt(e.target.value);
                      setFormData({...formData, medicines: newMeds});
                    }}
                  />
                </div>
                <div className="form-group">
                  <label>Remark</label>
                  <input
                    type="text"
                    value={medicine.remark || ''}
                    onChange={(e) => {
                      const newMeds = [...formData.medicines];
                      newMeds[index].remark = e.target.value;
                      setFormData({...formData, medicines: newMeds});
                    }}
                  />
                </div>
              </div>

              {formData.medicines.length > 1 && (
                <button
                  type="button"
                  className="btn btn-danger btn-small"
                  onClick={() => {
                    const newMeds = formData.medicines.filter((_, i) => i !== index);
                    setFormData({...formData, medicines: newMeds});
                  }}
                >
                  Remove Medicine
                </button>
              )}
            </div>
          ))}

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              const newMeds = [...(formData.medicines || []), {
                medicineName: '',
                days: 1,
                remark: '',
                dosageEntity: { morning: false, afternoon: false, night: false }
              }];
              setFormData({...formData, medicines: newMeds});
            }}
          >
            Add Medicine
          </button>

          <div className="form-buttons">
            <button type="submit" className="btn btn-primary">Create Record</button>
            <button 
              type="button" 
              className="btn btn-secondary"
              onClick={() => setCurrentView('dashboard')}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  const renderMedicalHistory = () => (
    <div className="medical-history-container">
      <div className="history-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Medical History</h2>
        <div>
          <button className="btn btn-primary" onClick={downloadMedicalHistory} style={{ marginRight: 10 }}>
            📥 Download Brochure
          </button>
          <button className="btn btn-secondary" onClick={() => setCurrentView('dashboard')}>
            Back to Dashboard
          </button>
        </div>
      </div>

      {medicalHistory ? (
        <>
          <div className="patient-info-card">
            <h3>Patient Information</h3>
            <div className="info-grid">
              <div><strong>Name:</strong> {medicalHistory.patientEntity?.userName}</div>
              <div><strong>Health Card:</strong> {medicalHistory.patientEntity?.healthCardNo}</div>
              <div><strong>Age:</strong> {medicalHistory.patientEntity?.age} years</div>
              <div><strong>Gender:</strong> {medicalHistory.patientEntity?.gender}</div>
              <div><strong>Weight:</strong> {medicalHistory.patientEntity?.weight} kg</div>
              <div><strong>BP:</strong> {medicalHistory.patientEntity?.bloodPressure}</div>
            </div>
          </div>

          <h3 className="records-title">Medical Records</h3>
          {medicalHistory.medicalRecordResponseDTOList?.map((record, idx) => (
            <div key={idx} className="record-card">
              <div className="record-header">
                <div>
                  <strong>Record ID:</strong> {record.medicalRecordId}
                </div>
                <div>
                  <strong>Date:</strong> {record.createdDate}
                </div>
                <div>
                  <strong>Doctor Reg No:</strong> {record.doctorRegNo}
                </div>
              </div>

              <h4>Prescribed Medicines:</h4>
              <div className="medicines-list">
                {record.medicineInfoEntities?.map((med, midx) => (
                  <div key={midx} className="medicine-item">
                    <div className="medicine-name">{med.medicineName}</div>
                    <div className="medicine-details">
                      <span className="dosage-badge">
                        {med.dosageEntity?.morning && '🌅 Morning '}
                        {med.dosageEntity?.afternoon && '☀️ Afternoon '}
                        {med.dosageEntity?.night && '🌙 Night'}
                      </span>
                      <span className="days-badge"> {med.days} days</span>
                    </div>
                    {med.remark && <div className="medicine-remark">Note: {med.remark}</div>}
                  </div>
                )) || <div>No medicines</div>}
              </div>
            </div>
          )) || <div>No records</div>}
        </>
      ) : (
        <p>No medical history available.</p>
      )}
    </div>
  );

  return (
    <div className="app">
      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      {currentView === 'home' && renderHome()}
      {currentView === 'login' && renderLogin()}
      {currentView === 'signup' && renderSignUp()}
      {currentView === 'dashboard' && renderDashboard()}
      {currentView === 'editProfile' && renderEditProfile()}
      {currentView === 'createRecord' && renderCreateRecord()}
      {currentView === 'medicalHistory' && renderMedicalHistory()}
    </div>
  );
}
