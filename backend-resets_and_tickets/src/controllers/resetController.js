import { performDatabaseReset } from '../services/resetService.js';

export const resetData = async (req, res) => {
  try {
    const details = await performDatabaseReset();
    res.json({ 
      message: 'All data has been reset successfully.',
      details
    });
  } catch (error) {
    console.error('Reset failed:', error);
    res.status(500).json({ error: error.message });
  }
};
