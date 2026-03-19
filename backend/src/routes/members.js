const express = require('express');
const Member = require('../models/Member');
const verifyToken = require('../middleware/verifyToken');

const router = express.Router();

router.use(verifyToken);

router.get('/', async (req, res) => {
  try {
    const members = await Member.findAll({ order: [['name', 'ASC']] });
    // Normalize id mapping for frontend backwards compatibility
    const mapped = members.map(m => ({ ...m.toJSON(), _id: m.id }));
    res.json(mapped);
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, position } = req.body;
    if (!name) return res.status(400).json({ message: 'Name is required.' });
    const member = await Member.create({ name, position });
    res.status(201).json({ ...member.toJSON(), _id: member.id });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { name, position } = req.body;
    const member = await Member.findByPk(req.params.id);
    if (!member) return res.status(404).json({ message: 'Member not found.' });
    
    await member.update({ name, position });
    res.json({ ...member.toJSON(), _id: member.id });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Member.destroy({ where: { id: req.params.id } });
    if (!deleted) return res.status(404).json({ message: 'Member not found.' });
    res.json({ message: 'Member deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
});

module.exports = router;
