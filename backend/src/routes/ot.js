const express = require('express');
const { Op } = require('sequelize');
const OTRecord = require('../models/OTRecord');
const Member = require('../models/Member');
const verifyToken = require('../middleware/verifyToken');

const router = express.Router();

router.use(verifyToken);

router.get('/', async (req, res) => {
  try {
    const { month, year } = req.query;
    let whereClause = {};

    if (month && year) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0, 23, 59, 59);
      whereClause.date = {
        [Op.between]: [startDate, endDate]
      };
    }

    const records = await OTRecord.findAll({
      where: whereClause,
      include: [{
        model: Member,
        as: 'memberId_ref',
        attributes: ['id', 'name', 'position']
      }],
      order: [['date', 'ASC']]
    });

    const mapped = records.map(r => {
      const json = r.toJSON();
      return {
        ...json,
        _id: json.id,
        memberId: { ...json.memberId_ref, _id: json.memberId_ref?.id }
      };
    });

    res.json(mapped);
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { memberId, date, multiplier, hours } = req.body;

    if (!memberId || !date || !multiplier || !hours)
      return res.status(400).json({ message: 'All fields are required.' });

    const record = await OTRecord.create({
      memberId,
      date: new Date(date),
      multiplier: Number(multiplier),
      hours: Number(hours),
      createdBy: req.user.id,
    });

    const populated = await OTRecord.findByPk(record.id, {
      include: [{ model: Member, as: 'memberId_ref' }]
    });

    const json = populated.toJSON();
    res.status(201).json({
      ...json,
      _id: json.id,
      memberId: { ...json.memberId_ref, _id: json.memberId_ref?.id }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { memberId, date, multiplier, hours } = req.body;
    const record = await OTRecord.findByPk(req.params.id);
    
    if (!record) return res.status(404).json({ message: 'OT record not found.' });

    await record.update({ memberId, date: new Date(date), multiplier: Number(multiplier), hours: Number(hours) });
    
    const populated = await OTRecord.findByPk(record.id, {
      include: [{ model: Member, as: 'memberId_ref' }]
    });

    const json = populated.toJSON();
    res.json({
      ...json,
      _id: json.id,
      memberId: { ...json.memberId_ref, _id: json.memberId_ref?.id }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const deleted = await OTRecord.destroy({ where: { id: req.params.id } });
    if (!deleted) return res.status(404).json({ message: 'OT record not found.' });
    res.json({ message: 'OT record deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
});

module.exports = router;
