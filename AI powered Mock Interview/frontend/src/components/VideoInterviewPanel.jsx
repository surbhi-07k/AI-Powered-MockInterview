
import React, {
  useCallback,
  useEffect,
  useRef,
  useState
} from 'react';

const VideoInterviewPanel = ({
  topic,
  question,
  candidateName = 'there',
  onTranscript,
  currentAnswer = '',
  initialStream
}) => {
  const videoRef = useRef(null);
  const streamRef = useRef(initialStream || null);
  const ownsStreamRef = useRef(false);

  const recognitionRef = useRef(null);
  const baseAnswerRef = useRef('');
  const hasRecognizedSpeechRef = useRef(false);
  const manualStopRef = useRef(false);
  const onTranscriptRef = useRef(onTranscript);
  onTranscriptRef.current = onTranscript;
  const [mediaReady, setMediaReady] = useState(false);
  const [mediaError, setMediaError] = useState('');
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [interviewStarted, setInterviewStarted] = useState(false);
  const [introFinished, setIntroFinished] = useState(false);

  // ------------------------------------------
  // CAMERA AND MICROPHONE
  // ------------------------------------------

  useEffect(() => {
    let active = true;

    const initializeMedia = async () => {
      try {
        let stream = initialStream || streamRef.current;

        const hasLiveVideo = stream?.getVideoTracks().some(
          (track) => track.readyState === 'live'
        );

        const hasLiveAudio = stream?.getAudioTracks().some(
          (track) => track.readyState === 'live'
        );

        if (!stream || !hasLiveVideo || !hasLiveAudio) {
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true
          });

          ownsStreamRef.current = true;
        } else {
          ownsStreamRef.current = false;
        }

        if (!active) {
          if (ownsStreamRef.current) {
            stream.getTracks().forEach((track) => track.stop());
          }
          return;
        }

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }

        setMediaReady(true);
        setMediaError('');
      } catch (error) {
        console.error('Camera/microphone error:', error);

        setMediaReady(false);
        setMediaError(
          'Camera or microphone permission was denied. Please allow access in your browser.'
        );
      }
    };

    initializeMedia();

    return () => {
      active = false;

      if (ownsStreamRef.current) {
        streamRef.current?.getTracks().forEach((track) => {
          track.stop();
        });
      }
    };
  }, [initialStream]);

  // ------------------------------------------
  // STOP AI SPEECH
  // ------------------------------------------

  const stopSpeaking = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    setSpeaking(false);
  }, []);

  // ------------------------------------------
  // AI TEXT TO SPEECH
  // ------------------------------------------

  const speakText = useCallback((text, onComplete) => {
  if (!('speechSynthesis' in window)) {
    setMediaError(
      'AI voice is not supported in this browser. Please use Google Chrome or Microsoft Edge.'
    );
    onComplete?.();
    return;
  }

  if (!text?.trim()) {
    onComplete?.();
    return;
  }

  const synth = window.speechSynthesis;

  synth.cancel();

  const utterance = new SpeechSynthesisUtterance(text.trim());

  utterance.lang = 'en-IN';
  utterance.rate = 0.9;
  utterance.pitch = 1;
  utterance.volume = 1;

  let completed = false;

  const finishSpeech = () => {
    if (completed) return;

    completed = true;
    setSpeaking(false);
    onComplete?.();
  };

  const setAvailableVoice = () => {
    const voices = synth.getVoices();

    const selectedVoice =
      voices.find((voice) => voice.lang.toLowerCase() === 'en-in') ||
      voices.find((voice) => voice.lang.toLowerCase().startsWith('en'));

    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
  };

  setAvailableVoice();

  utterance.onstart = () => {
    setSpeaking(true);
    setMediaError('');
  };

  utterance.onend = finishSpeech;

  utterance.onerror = (event) => {
    console.error('AI speech error:', event.error);

    setMediaError(
      `AI voice playback failed: ${event.error}. You can click Read Question to retry.`
    );

    finishSpeech();
  };

  synth.resume();

  window.setTimeout(() => {
    setAvailableVoice();
    synth.speak(utterance);
  }, 250);
}, []);

  // ------------------------------------------
  // START AI INTERVIEW
  // ------------------------------------------

  const startInterview = () => {
    if (!mediaReady) {
      setMediaError(
        'Please wait until your camera and microphone are connected.'
      );
      return;
    }

    if (!('speechSynthesis' in window)) {
      setMediaError(
        'Please use Google Chrome or Microsoft Edge for AI voice.'
      );
      return;
    }

    if (interviewStarted) return;

    const hour = new Date().getHours();

    const greeting =
      hour >= 5 && hour < 12
        ? 'Good morning'
        : hour >= 12 && hour < 17
          ? 'Good afternoon'
          : 'Good evening';

    const name = candidateName?.trim() || 'there';
    const interviewTopic = topic || 'General Technical';

    const introduction = `
      ${greeting}, ${name}!
      Welcome to your AI powered mock interview.
      I am your AI interviewer.
      Today, your interview topic is ${interviewTopic}.
      I will ask you questions one by one.
      Listen carefully to each question.
      You can answer by typing or by using the Answer by Voice button.
      Your spoken answer will appear in the answer box.
      You can review and edit your answer before submitting it.
      Are you ready? Let us begin.
    `;

    setInterviewStarted(true);
    setMediaError('');

    speakText(introduction, () => {
      setIntroFinished(true);
    });
  };

  // ------------------------------------------
  // STOP VOICE RECOGNITION
  // ------------------------------------------

  const stopListening = useCallback(() => {
  const recognition = recognitionRef.current;

  manualStopRef.current = true;

  if (recognition) {
    try {
      recognition.stop();
    } catch (error) {
      console.warn('Recognition stop:', error);
    }
  }

  setListening(false);
}, []);

  // ------------------------------------------
  // RESET VOICE WHEN QUESTION CHANGES
  // ------------------------------------------

  useEffect(() => {
  stopListening();

  baseAnswerRef.current = '';
  hasRecognizedSpeechRef.current = false;
  manualStopRef.current = true;

  onTranscriptRef.current?.('');
}, [question, stopListening]);

  // ------------------------------------------
  // READ NEW QUESTION
  // ------------------------------------------

  useEffect(() => {
  if (!interviewStarted || !introFinished || !question) {
    return;
  }

  const timer = window.setTimeout(() => {
    speakText(question);
  }, 500);

  return () => {
    window.clearTimeout(timer);
  };
}, [interviewStarted, introFinished, question, speakText]);

  // ------------------------------------------
  // START VOICE ANSWER
  // ------------------------------------------

  const startSpeechInput = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setMediaError(
        'Speech recognition is not supported in this browser. Please use the latest Google Chrome or Microsoft Edge.'
      );
      return;
    }

    if (listening) {
      stopListening();
      return;
    }

    if (!mediaReady) {
      setMediaError(
        'Please connect your microphone before speaking.'
      );
      return;
    }

    stopSpeaking();

    const recognition = new SpeechRecognition();

    recognition.lang = 'en-IN';
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    // Start from the current question's answer only.
    baseAnswerRef.current = currentAnswer.trim();

    hasRecognizedSpeechRef.current = false;
    manualStopRef.current = false;

    recognition.onstart = () => {
      if (recognitionRef.current !== recognition) return;

      setListening(true);
      setMediaError('');
    };

    recognition.onresult = (event) => {
  if (recognitionRef.current !== recognition) return;

  let finalTranscript = '';
  let interimTranscript = '';

  for (let i = event.resultIndex; i < event.results.length; i++) {
    const transcript = event.results[i][0].transcript.trim();

    if (event.results[i].isFinal) {
      finalTranscript += `${transcript} `;
    } else {
      interimTranscript += `${transcript} `;
    }
  }

  if (finalTranscript.trim()) {
    baseAnswerRef.current = [
      baseAnswerRef.current,
      finalTranscript.trim()
    ]
      .filter(Boolean)
      .join(' ')
      .trim();
  }

  const spokenAnswer = [
    baseAnswerRef.current,
    interimTranscript.trim()
  ]
    .filter(Boolean)
    .join(' ')
    .trim();

  if (spokenAnswer) {
    hasRecognizedSpeechRef.current = true;

    // Send the recognized speech to the InterviewRoom textarea.
    onTranscriptRef.current?.(spokenAnswer);
  }
};


    recognition.onerror = (event) => {
      if (recognitionRef.current !== recognition) return;

      console.error('Speech recognition error:', event.error);

      setListening(false);

      switch (event.error) {
        case 'not-allowed':
        case 'service-not-allowed':
          setMediaError(
            'Microphone permission denied. Click the lock icon near the browser address bar and allow microphone access.'
          );
          break;

        case 'no-speech':
          setMediaError(
            'No speech detected. Please speak clearly and try again.'
          );
          break;

        case 'audio-capture':
          setMediaError(
            'No microphone was detected. Check your microphone connection and Windows sound settings.'
          );
          break;

        case 'network':
          setMediaError(
            'Speech recognition network error. Check your internet connection and try again.'
          );
          break;

        case 'aborted':
          break;

        default:
          setMediaError(
            `Speech recognition failed: ${event.error}. Please try again.`
          );
      }
    };

    recognition.onend = () => {
      const wasCurrentRecognition =
        recognitionRef.current === recognition;

      if (!wasCurrentRecognition) return;

      recognitionRef.current = null;
      setListening(false);

      if (
        !manualStopRef.current &&
        !hasRecognizedSpeechRef.current
      ) {
        setMediaError(
          'No speech was converted into text. Check your microphone and try speaking again.'
        );
      }
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch (error) {
      console.error('Could not start recognition:', error);

      recognitionRef.current = null;
      setListening(false);

      setMediaError(
        'Could not start voice recognition. Please try clicking Answer by Voice again.'
      );
    }
  };

  // ------------------------------------------
  // COMPONENT CLEANUP
  // ------------------------------------------

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }

      const recognition = recognitionRef.current;

      if (recognition) {
        try {
          recognition.stop();
        } catch (error) {
          console.warn('Recognition cleanup:', error);
        }

        recognitionRef.current = null;
      }

      if (ownsStreamRef.current) {
        streamRef.current?.getTracks().forEach((track) => {
          track.stop();
        });
      }
    };
  }, []);

  // ------------------------------------------
  // UI
  // ------------------------------------------

  return (
    <section
      className="glass-card video-interview-panel"
      style={{
        padding: '1.25rem',
        marginBottom: '1.5rem'
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
          flexWrap: 'wrap',
          marginBottom: '1rem'
        }}
      >
        <div>
          <h3 style={{ margin: 0 }}>
            AI Interview Room
          </h3>

          <small style={{ color: 'var(--text-secondary)' }}>
            Your camera and microphone must be connected.
          </small>
        </div>

        <span
          className={`badge ${
            mediaReady ? 'badge-success' : 'badge-warning'
          }`}
        >
          {mediaReady
            ? 'Camera & Mic Connected'
            : 'Connecting devices...'}
        </span>
      </div>

      <div
        className="video-interview-content"
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
          gap: '1rem',
          alignItems: 'center'
        }}
      >
        {/* Candidate Camera */}
        <div
          style={{
            background: '#111827',
            borderRadius: '12px',
            overflow: 'hidden',
            minHeight: '220px'
          }}
        >
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            style={{
              width: '100%',
              height: '100%',
              minHeight: '220px',
              objectFit: 'cover'
            }}
          />
        </div>

        {/* AI Interviewer */}
        <div>
          <div
            style={{
              fontSize: '3rem',
              marginBottom: '.5rem'
            }}
          >
            🤖
          </div>

          <strong>AI Interviewer</strong>

          <p
            style={{
              color: 'var(--text-secondary)',
              margin: '.5rem 0 1rem'
            }}
          >
            {speaking
              ? '🔊 AI is speaking...'
              : listening
                ? '🎤 Listening to your answer...'
                : interviewStarted
                  ? 'AI is ready for your answer.'
                  : 'Click Start AI Interview to begin.'}
          </p>

          {!interviewStarted && (
            <button
              type="button"
              className="btn-primary"
              onClick={startInterview}
              disabled={!mediaReady}
              style={{ marginBottom: '.75rem' }}
            >
              Start AI Interview
            </button>
          )}

          <div
            style={{
              display: 'flex',
              gap: '.6rem',
              flexWrap: 'wrap'
            }}
          >
            <button
              type="button"
              className="btn-secondary"
              onClick={() => speakText(question)}
              disabled={!mediaReady || !question}
            >
              🔊 Read Question
            </button>

            <button
              type="button"
              className="btn-primary"
              onClick={startSpeechInput}
              disabled={!mediaReady || !interviewStarted}
            >
              {listening
                ? 'Stop Voice Answer'
                : '🎤 Answer by Voice'}
            </button>
          </div>
        </div>
      </div>

      {mediaError && (
        <div
          role="alert"
          style={{
            color: '#ef4444',
            background: 'rgba(239, 68, 68, 0.08)',
            border: '1px solid rgba(239, 68, 68, 0.25)',
            padding: '.8rem 1rem',
            borderRadius: '10px',
            marginTop: '1rem'
          }}
        >
          {mediaError}
        </div>
      )}

      <style>{`
        @media (max-width: 640px) {
          .video-interview-content {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  );
};

export default VideoInterviewPanel;
