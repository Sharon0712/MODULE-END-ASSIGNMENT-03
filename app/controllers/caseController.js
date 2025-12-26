const mongoose = require('mongoose');
const Case = require('../models/Case');


exports.createCase = async (req, res) => {
  try {
    const { customer_id, assigned_to, priority = 'low', status = 'open' } = req.body;

    if (!customer_id) {
      return res.status(400).json({ error: 'customer_id is required' });
    }

    const newCase = new Case({ customer_id, assigned_to, priority, status });
    await newCase.save();

    return res.status(201).json({ message: 'Case created successfully', data: newCase });
  } catch (err) {
    console.error('Error creating case:', err);
    return res.status(500).json({ error: 'Failed to create case' });
  }
};

exports.getCases = async (req, res) => {
  try {
    const filter = {};
    if (req.query.customer_id) filter.customer_id = req.query.customer_id;
    if (req.query.status) filter.status = req.query.status;

    const cases = await Case.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({ data: cases });
  } catch (err) {
    console.error('Error fetching cases:', err);
    return res.status(500).json({ error: 'Failed to fetch cases' });
  }
};


exports.getCaseById = async (req, res) => {
  try {
    const caseId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(caseId)) {
      return res.status(400).json({ error: 'Invalid case id' });
    }

    const found = await Case.findById(caseId);
    if (!found) return res.status(404).json({ error: 'Case not found' });

    return res.status(200).json({ data: found });
  } catch (err) {
    console.error('Error getting case:', err);
    return res.status(500).json({ error: 'Failed to get case' });
  }
};


exports.updateCase = async (req, res) => {
  try {
    const caseId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(caseId)) {
      return res.status(400).json({ error: 'Invalid case id' });
    }

    const allowed = ['priority', 'status', 'assigned_to'];
    const updates = {};
    allowed.forEach((k) => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No valid fields to update' });
    }

    const updatedCase = await Case.findByIdAndUpdate(caseId, updates, { new: true });
    if (!updatedCase) return res.status(404).json({ error: 'Case not found' });

    return res.status(200).json({ message: 'Case updated successfully', data: updatedCase });
  } catch (err) {
    console.error('Error updating case:', err);
    return res.status(500).json({ error: 'Failed to update case' });
  }
};

exports.deleteCase = async (req, res) => {
  try {
    const caseId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(caseId)) {
      return res.status(400).json({ error: 'Invalid case id' });
    }

    const removed = await Case.findByIdAndDelete(caseId);
    if (!removed) return res.status(404).json({ error: 'Case not found' });

    return res.status(200).json({ message: 'Case deleted successfully' });
  } catch (err) {
    console.error('Error deleting case:', err);
    return res.status(500).json({ error: 'Failed to delete case' });
  }
};
