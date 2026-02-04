import { getBodyParts, getSymptomsByBodyPart, createSymptomLog } from '../models/symptomModel.js';
import { analyzeSymptoms } from '../services/symptomAnalyzer.js';

export const getBodyPartsController = async (req, res) => {
  try {
    const bodyParts = await getBodyParts();
    
    const enriched = await Promise.all(
      bodyParts.map(async (bodyPart) => {
        const symptoms = await getSymptomsByBodyPart(bodyPart.id);
        return {
          id: bodyPart.id,
          name: bodyPart.name_vi || bodyPart.name,
          icon: bodyPart.icon,
          symptoms: symptoms.map((s) => ({
            id: s.id,
            name: s.name_vi || s.name,
          })),
        };
      })
    );
    
    return res.json(enriched);
  } catch (err) {
    console.error('Get body parts error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const checkSymptoms = async (req, res) => {
  try {
    const { symptoms, duration_days, severity } = req.body;

    if (!symptoms || !Array.isArray(symptoms) || symptoms.length === 0) {
      return res.status(400).json({ message: 'symptoms array is required and must not be empty' });
    }

    if (!severity || !['mild', 'moderate', 'severe'].includes(severity)) {
      return res.status(400).json({ message: 'severity is required and must be one of: mild, moderate, severe' });
    }

    const analysis = analyzeSymptoms(symptoms, duration_days, severity);

    await createSymptomLog({
      userId: req.user.id,
      symptoms,
      durationDays: duration_days || null,
      severity,
      analysisResult: analysis,
    });

    return res.json(analysis);
  } catch (err) {
    console.error('Check symptoms error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};
