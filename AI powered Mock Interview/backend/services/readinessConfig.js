
const DEFAULT_WEIGHTS = {
  resume: 20,
  interview: 40,
  skills: 40,
};

const DEFAULT_THRESHOLDS = {
  placementReady: 75,
  highPotential: 60,
};

// Read and validate environment values.
const readNumber = (value, fallback, min = 0, max = 100) => {
  if (value === undefined || value.trim?.() === '') {
    return fallback;
  }

  const parsed = Number(value);

  return Number.isFinite(parsed) && parsed >= min && parsed <= max
    ? parsed
    : fallback;
};

// Configurable scoring weights.
const configuredWeights = {
  resume: readNumber(process.env.READINESS_RESUME_WEIGHT, 20, 0.01),
  interview: readNumber(process.env.READINESS_INTERVIEW_WEIGHT, 40, 0.01),
  skills: readNumber(process.env.READINESS_SKILLS_WEIGHT, 40, 0.01),
};

const totalWeight = Object.values(configuredWeights).reduce(
  (total, weight) => total + weight,
  0
);

const validWeights = Math.abs(totalWeight - 100) < 0.001;

const SCORING_WEIGHTS = Object.freeze(
  validWeights ? configuredWeights : DEFAULT_WEIGHTS
);

// Configurable classification thresholds.
const configuredThresholds = {
  placementReady: readNumber(
    process.env.READINESS_PLACEMENT_READY_THRESHOLD,
    75
  ),
  highPotential: readNumber(
    process.env.READINESS_HIGH_POTENTIAL_THRESHOLD,
    60
  ),
};

const validThresholds =
  configuredThresholds.placementReady >= configuredThresholds.highPotential;

const CLASSIFICATION_RULES = Object.freeze(
  validThresholds ? configuredThresholds : DEFAULT_THRESHOLDS
);

// Supported candidate categories.
const CANDIDATE_TYPES = Object.freeze([
  'fresher',
  'internship',
  'experienced',
]);

module.exports = {
  SCORING_WEIGHTS,
  CLASSIFICATION_RULES,
  CANDIDATE_TYPES,
};
