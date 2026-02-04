import { createVitalSign, getVitalSigns, getLatestVitals } from '../models/vitalSignModel.js';
import { analyzeVital, getVitalUnit } from '../utils/vitalAnalysis.js';
import { getDateRange } from '../utils/dateHelpers.js';

const VALID_VITAL_TYPES = ['heart_rate', 'blood_pressure', 'spo2', 'temperature', 'blood_sugar'];

export const logVital = async (req, res) => {
  try {
    const { type, value, value2, notes, measured_at } = req.body;

    if (!type || !VALID_VITAL_TYPES.includes(type)) {
      return res.status(400).json({ message: 'type is required and must be one of: ' + VALID_VITAL_TYPES.join(', ') });
    }

    if (!value || value <= 0) {
      return res.status(400).json({ message: 'value is required and must be positive' });
    }

    if (type === 'blood_pressure' && (!value2 || value2 <= 0)) {
      return res.status(400).json({ message: 'value2 (diastolic) is required for blood_pressure' });
    }

    const measuredAtDate = measured_at ? new Date(measured_at) : new Date();
    
    if (measuredAtDate > new Date()) {
      return res.status(400).json({ message: 'measured_at cannot be in the future' });
    }

    const unit = getVitalUnit(type);
    
    const vitalSign = await createVitalSign({
      userId: req.user.id,
      type,
      value: Number(value),
      value2: value2 ? Number(value2) : null,
      unit,
      notes,
      measuredAt: measuredAtDate,
    });

    const analysis = analyzeVital(type, Number(value), value2 ? Number(value2) : null);

    return res.status(201).json({
      ...vitalSign,
      analysis,
    });
  } catch (err) {
    console.error('Log vital error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getVitalsController = async (req, res) => {
  try {
    const { type } = req.query;
    
    if (type && !VALID_VITAL_TYPES.includes(type)) {
      return res.status(400).json({ message: 'Invalid vital type' });
    }

    const { from, to } = getDateRange(req.query.from, req.query.to);

    const vitals = await getVitalSigns({
      userId: req.user.id,
      type: type || null,
      fromDate: from,
      toDate: to,
    });

    const enrichedVitals = vitals.map((vital) => {
      const analysis = analyzeVital(vital.type, Number(vital.value), vital.value2 ? Number(vital.value2) : null);
      return {
        ...vital,
        value: Number(vital.value),
        value2: vital.value2 ? Number(vital.value2) : null,
        analysis,
      };
    });

    return res.json(enrichedVitals);
  } catch (err) {
    console.error('Get vitals error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getLatestVitalsController = async (req, res) => {
  try {
    const latestVitals = await getLatestVitals({ userId: req.user.id });

    const result = {};
    
    Object.keys(latestVitals).forEach((type) => {
      const vital = latestVitals[type];
      if (vital) {
        const analysis = analyzeVital(vital.type, Number(vital.value), vital.value2 ? Number(vital.value2) : null);
        result[type] = {
          id: vital.id,
          value: Number(vital.value),
          value2: vital.value2 ? Number(vital.value2) : null,
          unit: vital.unit,
          measured_at: vital.measured_at,
          analysis,
        };
      } else {
        result[type] = null;
      }
    });

    return res.json(result);
  } catch (err) {
    console.error('Get latest vitals error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};
