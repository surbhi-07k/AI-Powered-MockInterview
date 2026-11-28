import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { toast } from 'react-toastify';
import { uploadResume, getResume } from '../api/resume';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  FiUploadCloud,
  FiFileText,
  FiCheckCircle,
  FiRefreshCw,
  FiArrowRight,
  FiBriefcase,
  FiCompass,
  FiCpu,
  FiAlertCircle,
  FiX
} from 'react-icons/fi';

const ResumeUpload = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [fetchingExisting, setFetchingExisting] = useState(true);
  const [resumeData, setResumeData] = useState(null);
  const navigate = useNavigate();

  // Load previously parsed resume if present
  useEffect(() => {
    // Clear notifications left over from previous pages
  toast.dismiss();
    const fetchExistingResume = async () => {
      try {
        setFetchingExisting(true);
        const res = await getResume();
        const parsed = res.data?.resume;
        if (parsed && (parsed.skills?.length || parsed.experience || parsed.suggestedTopics?.length)) {
          setResumeData(parsed);
        }
      } catch (err) {
        // Safe to ignore on initial load
      } finally {
        setFetchingExisting(false);
      }
    };

    fetchExistingResume();
  }, []);

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    if (rejectedFiles && rejectedFiles.length > 0) {
      toast.error('Only PDF documents are supported (max 10MB).');
      return;
    }
    if (acceptedFiles && acceptedFiles.length > 0) {
      setSelectedFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error('Please choose or drag a PDF resume first.');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('resume', selectedFile);

    try {
      const res = await uploadResume(formData);
      const data = res.data?.resume || res.data?.data || res.data;
      setResumeData(data);
      setSelectedFile(null);
      toast.success('Resume analyzed successfully by AI!');
    } catch (err) {
      console.error('Upload failed:', err);
      const msg = err.response?.data?.message || err.response?.data?.error || 'Failed to upload and parse resume.';
      toast.error(msg);
    } finally {
      setUploading(false);
    }
  };

  const handleSelectSuggestedTopic = (topic) => {
    navigate('/interview/setup', { state: { selectedTopic: topic } });
  };

  if (fetchingExisting) {
    return <LoadingSpinner fullScreen={false} message="Checking resume profile..." />;
  }

  return (
    <div className="resume-page container animate-fadeInUp">
      <div className="page-header">
        <span className="badge badge-primary">AI Skill Extractor</span>
        <h1 className="section-title">Resume Analysis & Profiling</h1>
        <p className="section-subtitle">
          Upload your resume in PDF format. Our AI extracts technical competencies, work history, 
          and formulates tailored interview topics.
        </p>
      </div>

      {/* Main Layout: Upload Zone + Analysis Display */}
      <div className="resume-grid">
        {/* Left Column: Dropzone & Upload Action */}
        <div className="resume-left-col">
          <div className="glass-card upload-card">
            <h2 className="card-heading">
              <FiUploadCloud className="heading-icon" />
              <span>{resumeData ? 'Upload New Resume' : 'Upload Resume'}</span>
            </h2>
            <p className="card-subtext">Supports PDF document up to 10MB</p>

            <div
              {...getRootProps()}
              className={`dropzone-box ${isDragActive ? 'drag-active' : ''} ${
                isDragReject ? 'drag-reject' : ''
              }`}
            >
              <input {...getInputProps()} />
              <div className="dropzone-icon">
                <FiUploadCloud />
              </div>
              {isDragActive ? (
                <p className="dropzone-prompt highlight">Drop your PDF resume here...</p>
              ) : (
                <>
                  <p className="dropzone-prompt">
                    Drag & drop your resume PDF here, or <span className="browse-text">Browse</span>
                  </p>
                  <span className="dropzone-hint">PDF format only</span>
                </>
              )}
            </div>

            {selectedFile && (
              <div className="selected-file-badge">
                <div className="file-info">
                  <FiFileText className="file-icon" />
                  <span className="file-name">{selectedFile.name}</span>
                  <span className="file-size">
                    ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                  </span>
                </div>
                <button
                  className="remove-file-btn"
                  onClick={() => setSelectedFile(null)}
                  title="Remove file"
                >
                  <FiX />
                </button>
              </div>
            )}

            <button
              onClick={handleUpload}
              disabled={!selectedFile || uploading}
              className="btn-primary upload-submit-btn"
            >
              {uploading ? (
                <>
                  <div className="loading-spinner" style={{ width: '18px', height: '18px', borderWidth: '2px' }}></div>
                  <span>Analyzing Resume with AI...</span>
                </>
              ) : (
                <>
                  <FiCpu />
                  <span>Extract & Analyze Profile</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: AI Analysis Results */}
        <div className="resume-right-col">
          {resumeData ? (
            <div className="analysis-results">
              {/* Card 1: Extracted Skills */}
              <div className="glass-card result-card">
                <div className="result-header">
                  <div className="result-title-group">
                    <FiCheckCircle className="result-icon text-emerald" />
                    <h3 className="result-title">Extracted Skills</h3>
                  </div>
                  <span className="badge badge-success">
                    {resumeData.skills?.length || 0} Identified
                  </span>
                </div>

                <div className="skills-badge-list">
                  {resumeData.skills && resumeData.skills.length > 0 ? (
                    resumeData.skills.map((skill, i) => (
                      <span key={i} className="skill-chip">
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p className="empty-text">No distinct skills extracted.</p>
                  )}
                </div>
              </div>

              {/* Card 3: Suggested Interview Topics */}
              <div className="glass-card result-card">
                <div className="result-header">
                  <div className="result-title-group">
                    <FiCompass className="result-icon text-cyan" />
                    <h3 className="result-title">Suggested Interview Topics</h3>
                  </div>
                  <span className="badge badge-primary">Recommended</span>
                </div>
                <p className="topics-subtext">
                  Click any suggested topic below to launch an adaptive interview customized to your profile:
                </p>

                <div className="suggested-topics-grid">
                  {resumeData.suggestedTopics && resumeData.suggestedTopics.length > 0 ? (
                    resumeData.suggestedTopics.map((topic, i) => (
                      <button
                        key={i}
                        onClick={() => handleSelectSuggestedTopic(topic)}
                        className="topic-action-chip"
                      >
                        <span className="topic-name">{topic}</span>
                        <FiArrowRight className="topic-arrow" />
                      </button>
                    ))
                  ) : (
                    ['React.js', 'Node.js', 'System Design', 'TypeScript'].map((t, i) => (
                      <button
                        key={i}
                        onClick={() => handleSelectSuggestedTopic(t)}
                        className="topic-action-chip"
                      >
                        <span className="topic-name">{t}</span>
                        <FiArrowRight className="topic-arrow" />
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-card empty-analysis-card">
              <div className="empty-bulb-icon">
                <FiCompass />
              </div>
              <h3 className="empty-heading">No Resume Analyzed Yet</h3>
              <p className="empty-desc">
                Upload your PDF resume on the left to unlock AI-powered skill extraction, 
                experience mapping, and customized interview recommendations.
              </p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .resume-page {
          padding-bottom: 4rem;
        }

        .resume-grid {
          display: grid;
          grid-template-columns: 1fr 1.3fr;
          gap: 2rem;
          align-items: flex-start;
        }

        .upload-card {
          padding: 2rem;
        }

        .card-heading {
          font-family: 'Outfit', sans-serif;
          font-size: 1.4rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 0.6rem;
          margin-bottom: 0.4rem;
        }

        .heading-icon {
          color: var(--primary);
        }

        .card-subtext {
          color: var(--text-secondary);
          font-size: 0.88rem;
          margin-bottom: 1.5rem;
        }

        .dropzone-box {
          border: 2px dashed rgba(67, 69, 230, 0.35);
          border-radius: var(--radius-md);
          padding: 2.75rem 1.5rem;
          text-align: center;
          background: rgba(99, 102, 241, 0.03);
          cursor: pointer;
          transition: var(--transition);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }

        .dropzone-box:hover {
          border-color: var(--primary);
          background: rgba(99, 102, 241, 0.08);
        }

        .drag-active {
          border-color: var(--accent-2);
          background: rgba(16, 185, 129, 0.1);
        }

        .drag-reject {
          border-color: var(--error);
          background: rgba(239, 68, 68, 0.1);
        }

        .dropzone-icon {
          font-size: 2.8rem;
          color: var(--primary);
          margin-bottom: 1rem;
          opacity: 0.85;
        }

        .dropzone-prompt {
          font-size: 0.95rem;
          color: var(--text-primary);
          margin-bottom: 0.5rem;
        }

        .dropzone-prompt.highlight {
          color: var(--accent-2);
          font-weight: 600;
        }

        .browse-text {
          color: var(--primary);
          font-weight: 600;
          text-decoration: underline;
        }

        .dropzone-hint {
          font-size: 0.78rem;
          color: var(--text-muted);
        }

        .selected-file-badge {
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid var(--border-color);
          padding: 0.75rem 1rem;
          border-radius: var(--radius-sm);
          margin-top: 1.25rem;
        }

        .file-info {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          overflow: hidden;
        }

        .file-icon {
          color: var(--primary);
          flex-shrink: 0;
        }

        .file-name {
          font-size: 0.88rem;
          font-weight: 500;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 200px;
        }

        .file-size {
          font-size: 0.75rem;
          color: var(--text-muted);
        }

        .remove-file-btn {
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          display: flex;
          padding: 0.25rem;
        }

        .remove-file-btn:hover {
          color: var(--error);
        }

        .upload-submit-btn {
          width: 100%;
          margin-top: 1.5rem;
        }

        /* Right Column Results */
        .analysis-results {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .result-card {
          padding: 1.75rem;
        }

        .result-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1.25rem;
        }

        .result-title-group {
          display: flex;
          align-items: center;
          gap: 0.6rem;
        }

        .result-icon {
          font-size: 1.35rem;
        }

        .text-emerald { color: var(--accent-2); }
        .text-indigo { color: var(--primary); }
        .text-cyan { color: var(--accent); }

        .result-title {
          font-family: 'Outfit', sans-serif;
          font-size: 1.2rem;
          font-weight: 700;
        }

        .skills-badge-list {
          display: flex;
          flex-wrap: wrap;
          gap: 0.6rem;
        }

        .skill-chip {
          background: rgba(128, 130, 236, 0.12);
          border: 1px solid rgba(99, 102, 241, 0.3);
          color: #c7d2fe;
          padding: 0.4rem 0.85rem;
          border-radius: 999px;
          font-size: 0.85rem;
          font-weight: 500;
        }

        .experience-body {
          line-height: 1.6;
          color: var(--text-secondary);
          font-size: 0.95rem;
        }

        .topics-subtext {
          font-size: 0.88rem;
          color: var(--text-muted);
          margin-bottom: 1rem;
        }

        .suggested-topics-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 0.85rem;
        }

        .topic-action-chip {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 0.85rem 1rem;
          color: var(--text-primary);
          display: flex;
          align-items: center;
          justify-content: space-between;
          cursor: pointer;
          transition: var(--transition);
        }

        .topic-action-chip:hover {
          background: rgba(99, 102, 241, 0.15);
          border-color: var(--primary);
          transform: translateY(-2px);
        }

        .topic-action-chip:hover .topic-arrow {
          transform: translateX(4px);
          color: var(--accent);
        }

        .topic-name {
          font-weight: 600;
          font-size: 0.9rem;
        }

        .topic-arrow {
          transition: var(--transition);
          color: var(--text-muted);
        }

        .empty-analysis-card {
          padding: 4rem 2rem;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .empty-bulb-icon {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          background: rgba(6, 182, 212, 0.1);
          color: var(--accent);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2rem;
          margin-bottom: 1.5rem;
        }

        .empty-heading {
          font-family: 'Outfit', sans-serif;
          font-size: 1.35rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
        }

        .empty-desc {
          color: var(--text-secondary);
          font-size: 0.92rem;
          max-width: 400px;
          line-height: 1.5;
        }

        .empty-text {
          color: var(--text-muted);
          font-size: 0.9rem;
        }

        @media (max-width: 900px) {
          .resume-grid {
            grid-template-columns: 1fr;
          }
          .suggested-topics-grid {
            grid-template-columns: 1fr;
          }
        }
          /* Main headings */
.resume-page .card-heading,
.resume-page .result-title,
.resume-page .empty-heading {
  color: #243746 !important;
}

/* Supporting text */
.resume-page .card-subtext,
.resume-page .topics-subtext,
.resume-page .empty-desc,
.resume-page .experience-body {
  color: #405568 !important;
}

/* Extracted Skills - IMPORTANT */
.resume-page .skill-chip {
  color: #263746 !important;
  background: rgba(74, 125, 132, 0.13) !important;
  border: 1px solid rgba(74, 125, 132, 0.35) !important;
  font-weight: 600 !important;
}

/* Suggested Topics */
.resume-page .topic-action-chip {
  color: #263746 !important;
}

.resume-page .topic-name {
  color: #263746 !important;
}

.resume-page .topic-arrow {
  color: #526579 !important;
}

/* Upload area */
.resume-page .dropzone-prompt {
  color: #34495e !important;
}

.resume-page .browse-text {
  color: #28777d !important;
}

.resume-page .dropzone-hint {
  color: #526579 !important;
}

/* File information */
.resume-page .file-name {
  color: #263746 !important;
}

.resume-page .file-size {
  color: #526579 !important;
}

/* Empty messages */
.resume-page .empty-text {
  color: #526579 !important;
}
      `}</style>
    </div>
  );
};

export default ResumeUpload;
