import { generateResponse, getSuggestions } from '../services/aiChatService.js';
import { getProfileByUserId } from '../models/profileModel.js';
import { getHealthStatsByUser } from '../models/healthStatModel.js';

export const chat = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ message: 'message is required' });
    }

    const profile = await getProfileByUserId(req.user.id);
    const healthStats = await getHealthStatsByUser(req.user.id);
    
    const userContext = {
      bmi: healthStats.length > 0 ? healthStats[0].bmi : null,
      age: profile?.age || null,
    };

    const reply = await generateResponse(message, userContext);
    
    const suggestions = [
      'Cho tôi lời khuyên về chế độ ăn',
      'Tôi nên tập gì để giảm cân?',
      'Phân tích tiến độ của tôi',
    ];

    return res.json({
      reply,
      suggestions,
    });
  } catch (err) {
    console.error('AI chat error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getSuggestionsController = async (req, res) => {
  try {
    const suggestions = getSuggestions();
    return res.json(suggestions);
  } catch (err) {
    console.error('Get suggestions error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};
