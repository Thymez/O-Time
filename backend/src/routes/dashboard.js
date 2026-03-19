const express = require('express');
const { Op } = require('sequelize');
const OTRecord = require('../models/OTRecord');
const Member = require('../models/Member');
const verifyToken = require('../middleware/verifyToken');

const router = express.Router();

router.use(verifyToken);

router.get('/summary', async (req, res) => {
  try {
    const { month, year } = req.query;
    const m = parseInt(month) || new Date().getMonth() + 1;
    const y = parseInt(year) || new Date().getFullYear();

    const startDate = new Date(y, m - 1, 1);
    const endDate = new Date(y, m, 0, 23, 59, 59);

    const records = await OTRecord.findAll({
      where: {
        date: {
          [Op.between]: [startDate, endDate]
        }
      },
      include: [{
        model: Member,
        as: 'memberId_ref',
        attributes: ['id', 'name', 'position']
      }],
      order: [['date', 'ASC']]
    });

    const jsonRecords = records.map(r => r.toJSON());

    const totalHours = jsonRecords.reduce((sum, r) => sum + r.hours, 0);

    const byMultiplier = { 1: 0, 1.5: 0, 3: 0 };
    jsonRecords.forEach((r) => {
      byMultiplier[r.multiplier] = (byMultiplier[r.multiplier] || 0) + r.hours;
    });

    const memberMap = {};
    jsonRecords.forEach((r) => {
      const id = r.memberId_ref?.id;
      if (!id) return;
      if (!memberMap[id]) {
        memberMap[id] = {
          memberId: id,
          _id: id,
          name: r.memberId_ref.name,
          position: r.memberId_ref.position,
          totalHours: 0,
          records: [],
        };
      }
      memberMap[id].totalHours += r.hours;
      memberMap[id].records.push({
        _id: r.id,
        id: r.id,
        date: r.date,
        multiplier: r.multiplier,
        hours: r.hours,
      });
    });

    const byMember = Object.values(memberMap).sort((a, b) =>
      a.name.localeCompare(b.name)
    );

    res.json({ totalHours, byMultiplier, byMember, month: m, year: y });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
});

module.exports = router;
