import { searchFoods, createFood } from '../models/foodModel.js';

export const searchFoodsController = async (req, res) => {
  try {
    const { search, limit } = req.query;

    if (!search) {
      return res.status(400).json({ message: 'search parameter is required' });
    }

    const foods = await searchFoods({
      query: search,
      limit: limit ? Number(limit) : 20,
      userId: req.user.id,
    });

    return res.json(foods);
  } catch (err) {
    console.error('Search foods error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const createCustomFood = async (req, res) => {
  try {
    const { name, calories_per_100g, protein_g, carbs_g, fat_g, fiber_g } = req.body;

    if (!name || !calories_per_100g) {
      return res.status(400).json({ message: 'name and calories_per_100g are required' });
    }

    if (calories_per_100g < 0 || calories_per_100g > 9999) {
      return res.status(400).json({ message: 'calories_per_100g must be between 0 and 9999' });
    }

    const food = await createFood({
      name: String(name),
      caloriesPer100g: Number(calories_per_100g),
      proteinG: protein_g ? Number(protein_g) : null,
      carbsG: carbs_g ? Number(carbs_g) : null,
      fatG: fat_g ? Number(fat_g) : null,
      fiberG: fiber_g ? Number(fiber_g) : null,
      createdBy: req.user.id,
    });

    return res.status(201).json(food);
  } catch (err) {
    console.error('Create custom food error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};
