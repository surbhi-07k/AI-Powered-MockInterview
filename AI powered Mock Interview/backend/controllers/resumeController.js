const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const Resume = require('../models/Resume');
const groqService = require('../services/groqService');

// @desc    Upload and analyze resume
// @route   POST /api/resume/upload
// @access  Private
const uploadResume = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, error: 'Please upload a PDF file' });
  }

  const filePath = req.file.path;
  let parsedText = '';

  try {
    if (!req.user) {
      if (fs.existsSync(filePath)) {
        try { fs.unlinkSync(filePath); } catch (e) {}
      }
      return res.status(401).json({ success: false, error: 'User session expired. Please log in again.' });
    }

    // 1. Read & Parse PDF with multi-layer fallback
    const dataBuffer = fs.readFileSync(filePath);
    try {
      const pdfData = await pdfParse(dataBuffer);
      parsedText = pdfData.text || '';
    } catch (parseErr) {
      console.warn('pdf-parse error, attempting raw text decoding:', parseErr.message);
      parsedText = dataBuffer.toString('latin1').replace(/[^\x20-\x7E\t\n\r]/g, ' ');
    }

    // Sanitize extracted text
    parsedText = (parsedText || '')
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!parsedText || parsedText.length < 20) {
      if (fs.existsSync(filePath)) {
        try { fs.unlinkSync(filePath); } catch (e) {}
      }
      return res.status(400).json({
        success: false,
        error: 'Could not extract text from this PDF. Please ensure the file has selectable text and is not an image scan.',
      });
    }

    // 2. Analyze with Groq AI (with heuristic fallback)
    let analysis;
    try {
      analysis = await groqService.analyzeResume(parsedText);
    } catch (groqErr) {
      console.error('Groq analysis failed, using heuristic extraction:', groqErr.message);
      analysis = null;
    }

    if (!analysis || !Array.isArray(analysis.skills) || analysis.skills.length === 0) {
      analysis = groqService.heuristicResumeAnalysis(parsedText);
    }

    const userId = req.user._id || req.user.id;

    // 3. Clear existing resume records for user
    await Resume.deleteMany({ userId });

    // 4. Save analysis to DB
    const resume = await Resume.create({
      userId,
      originalName: req.file.originalname || 'resume.pdf',
      fileName: req.file.filename || `${Date.now()}-resume.pdf`,
      parsedText: parsedText.substring(0, 4000),
      skills: analysis.skills || ['JavaScript', 'React', 'Node.js'],
      experience: analysis.experience || 'Entry to Mid Level',
      suggestedTopics: analysis.suggestedTopics || ['JavaScript', 'React', 'Node.js', 'System Design'],
      summary: analysis.summary || 'Resume analyzed successfully.',
    });

    // 5. Clean up temporary uploaded file
    if (fs.existsSync(filePath)) {
      try { fs.unlinkSync(filePath); } catch (e) {}
    }

    res.status(201).json({ success: true, resume });
  } catch (error) {
    if (fs.existsSync(filePath)) {
      try { fs.unlinkSync(filePath); } catch (e) {}
    }
    console.error('CRITICAL Upload resume error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Server error while processing resume. Please try again.',
    });
  }
};

// @desc    Get user's resume analysis
// @route   GET /api/resume
// @access  Private
const getResume = async (req, res) => {
  const userId = req.user._id || req.user.id;
  const resume = await Resume.findOne({ userId }).sort({ uploadedAt: -1 });

  if (!resume) {
    return res.json({ success: true, resume: null });
  }

  res.json({ success: true, resume });
};

module.exports = { uploadResume, getResume };
