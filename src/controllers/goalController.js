import {
  createGoal,
  getGoalsByUser,
  getGoalById,
  updateGoal,
  deleteGoal,
  getProgressHistory,
} from '../models/goalModel.js';
import { calculateProgressPercent, getGoalUnit } from '../utils/goalCalculations.js';

const VALID_GOAL_TYPES = ['weight_loss', 'weight_gain', 'exercise_days', 'water_intake', 'sleep_hours', 'steps'];

export const createGoalController = async (req, res) => {
  try {
    const { type, target_value, unit, deadline, description } = req.body;

    if (!type || !VALID_GOAL_TYPES.includes(type)) {
      return res.status(400).json({ message: 'type is required and must be one of: ' + VALID_GOAL_TYPES.join(', ') });
    }

    if (!target_value || target_value <= 0) {
      return res.status(400).json({ message: 'target_value is required and must be positive' });
    }

    if (!unit) {
      return res.status(400).json({ message: 'unit is required' });
    }

    if (deadline) {
      const deadlineDate = new Date(deadline);
      if (deadlineDate < new Date()) {
        return res.status(400).json({ message: 'deadline cannot be in the past' });
      }
    }

    const goal = await createGoal({
      userId: req.user.id,
      type,
      targetValue: Number(target_value),
      unit: String(unit),
      deadline: deadline || null,
      description: description || null,
    });

    return res.status(201).json(goal);
  } catch (err) {
    console.error('Create goal error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getGoalsController = async (req, res) => {
  try {
    const status = req.query.status || 'active';

    const goals = await getGoalsByUser({
      userId: req.user.id,
      status,
    });

    const enrichedGoals = goals.map((goal) => {
      const progressPercent = calculateProgressPercent(
        Number(goal.current_value),
        Number(goal.target_value),
        goal.type
      );

      return {
        id: goal.id,
        type: goal.type,
        target_value: Number(goal.target_value),
        current_value: Number(goal.current_value),
        progress_percent: Number(progressPercent.toFixed(2)),
        unit: goal.unit,
        deadline: goal.deadline,
        description: goal.description,
        status: goal.status,
        created_at: goal.created_at,
        updated_at: goal.updated_at,
      };
    });

    return res.json(enrichedGoals);
  } catch (err) {
    console.error('Get goals error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getGoalDetailController = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid ID' });
    }

    const goal = await getGoalById({ userId: req.user.id, id });

    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    const history = await getProgressHistory({ goalId: id });

    const progressPercent = calculateProgressPercent(
      Number(goal.current_value),
      Number(goal.target_value),
      goal.type
    );

    return res.json({
      id: goal.id,
      type: goal.type,
      target_value: Number(goal.target_value),
      current_value: Number(goal.current_value),
      progress_percent: Number(progressPercent.toFixed(2)),
      unit: goal.unit,
      deadline: goal.deadline,
      description: goal.description,
      status: goal.status,
      created_at: goal.created_at,
      updated_at: goal.updated_at,
      history,
    });
  } catch (err) {
    console.error('Get goal detail error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const updateGoalController = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid ID' });
    }

    const updates = {};

    if (req.body.target_value !== undefined) {
      updates.target_value = Number(req.body.target_value);
    }
    if (req.body.deadline !== undefined) {
      updates.deadline = req.body.deadline;
    }
    if (req.body.description !== undefined) {
      updates.description = req.body.description;
    }
    if (req.body.status !== undefined) {
      updates.status = req.body.status;
    }
    if (req.body.current_value !== undefined) {
      updates.current_value = Number(req.body.current_value);
    }

    const goal = await updateGoal({ userId: req.user.id, id, updates });

    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    const progressPercent = calculateProgressPercent(
      Number(goal.current_value),
      Number(goal.target_value),
      goal.type
    );

    return res.json({
      id: goal.id,
      type: goal.type,
      target_value: Number(goal.target_value),
      current_value: Number(goal.current_value),
      progress_percent: Number(progressPercent.toFixed(2)),
      unit: goal.unit,
      deadline: goal.deadline,
      description: goal.description,
      status: goal.status,
      created_at: goal.created_at,
      updated_at: goal.updated_at,
    });
  } catch (err) {
    console.error('Update goal error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const deleteGoalController = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid ID' });
    }

    const deleted = await deleteGoal({ userId: req.user.id, id });

    if (!deleted) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    return res.status(204).end();
  } catch (err) {
    console.error('Delete goal error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};
