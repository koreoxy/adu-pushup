/**
 * Pose utilities for calculating angles and evaluating push-up form
 */

/**
 * Calculates the angle (in degrees) at point B between points A, B, and C.
 * @param {Object} A - Landmark point A {x, y, z} (e.g., Shoulder)
 * @param {Object} B - Landmark point B {x, y, z} (e.g., Elbow)
 * @param {Object} C - Landmark point C {x, y, z} (e.g., Wrist)
 * @returns {number} Angle in degrees [0, 180]
 */
export const calculateAngle = (A, B, C) => {
  if (!A || !B || !C) return 180;

  // Vector BA
  const ba = {
    x: A.x - B.x,
    y: A.y - B.y,
    z: A.z - B.z
  };

  // Vector BC
  const bc = {
    x: C.x - B.x,
    y: C.y - B.y,
    z: C.z - B.z
  };

  // Dot product
  const dotProduct = ba.x * bc.x + ba.y * bc.y + ba.z * bc.z;

  // Magnitudes
  const magnitudeBA = Math.sqrt(ba.x * ba.x + ba.y * ba.y + ba.z * ba.z);
  const magnitudeBC = Math.sqrt(bc.x * bc.x + bc.y * bc.y + bc.z * bc.z);

  if (magnitudeBA * magnitudeBC === 0) return 180;

  // Cosine of angle
  let cosTheta = dotProduct / (magnitudeBA * magnitudeBC);
  
  // Clamp to avoid float precision issues out of range [-1, 1]
  cosTheta = Math.max(-1, Math.min(1, cosTheta));

  // Angle in radians then convert to degrees
  const angleRad = Math.acos(cosTheta);
  return angleRad * (180 / Math.PI);
};

/**
 * Evaluates the posture based on shoulder, hip, and ankle landmarks.
 * @param {Object} shoulder - Shoulder landmark
 * @param {Object} hip - Hip landmark
 * @param {Object} ankle - Ankle landmark
 * @returns {Object} Posture quality { isGood, feedback }
 */
export const checkPosture = (shoulder, hip, ankle) => {
  if (!shoulder || !hip || !ankle) {
    return { isGood: true, feedback: "" }; // Not enough data
  }

  // Calculate body line angle at the hip
  const hipAngle = calculateAngle(shoulder, hip, ankle);

  // Ideal plank posture should be straight (close to 180 degrees)
  // Usually, a tolerance of 15-20 degrees is acceptable.
  if (hipAngle < 155) {
    return { 
      isGood: false, 
      feedback: "Angkat pinggul Anda!" // Hips sagging / too low
    };
  } else if (hipAngle > 205) {
    return { 
      isGood: false, 
      feedback: "Turunkan pinggul Anda!" // Hips too high
    };
  }

  return { isGood: true, feedback: "Postur bagus!" };
};

/**
 * Calculates calorie burn estimation.
 * Standard push-up burns approx 0.48 - 0.72 calories per repetition
 * depending on speed and body weight. We'll use 0.55 cal/rep as a good middle ground.
 * @param {number} reps - Number of repetitions
 * @param {number} durationSeconds - Duration in seconds
 * @returns {number} Calories burned (rounded)
 */
export const estimateCalories = (reps, durationSeconds) => {
  // Base: 0.55 calories per rep
  const repCalories = reps * 0.55;
  
  // Met (Metabolic Equivalent) of Pushups is around 8.0.
  // Cal/min = 8 * 3.5 * weight_kg / 200. Assuming average weight 70kg -> ~9.8 cal/min = ~0.16 cal/sec.
  // For a passive workout time contribution:
  const timeCalories = durationSeconds * 0.05; 

  return Math.round((repCalories + timeCalories) * 10) / 10;
};
