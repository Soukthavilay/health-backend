import { upsertDeviceToken } from '../models/deviceTokenModel.js';

export const registerExpoPushToken = async (req, res) => {
  try {
    const { expo_push_token, enabled } = req.body;
    if (!expo_push_token) {
      return res.status(400).json({ message: 'expo_push_token is required' });
    }

    const row = await upsertDeviceToken({
      userId: req.user.id,
      expoPushToken: String(expo_push_token),
      enabled: enabled === undefined ? true : !!enabled,
    });

    return res.status(201).json({ device_token: row });
  } catch (err) {
    console.error('Register push token error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};
