const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Employee = require('../models/Employee');

// @route   POST api/employees
// @desc    Add new employee
// @access  Private
router.post('/', auth, async (req, res) => {
  const { name, email, department, skills, performanceScore, experience } = req.body;

  if (performanceScore == null) {
      return res.status(400).json({ msg: 'Performance score is required' });
  }

  try {
    let existingEmployee = await Employee.findOne({ email });
    if (existingEmployee) {
      return res.status(400).json({ msg: 'Employee with this email already exists' });
    }

    const newEmployee = new Employee({
      name,
      email,
      department,
      skills,
      performanceScore,
      experience
    });

    const employee = await newEmployee.save();
    res.json(employee);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/employees
// @desc    Get all employees
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const employees = await Employee.find().sort({ date: -1 });
    res.json(employees);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/employees/search
// @desc    Search/Filter employees by department
// @access  Private
router.get('/search', auth, async (req, res) => {
  try {
    const { department } = req.query;
    let query = {};
    if (department) {
        query.department = { $regex: new RegExp(department, "i") };
    }
    const employees = await Employee.find(query);
    res.json(employees);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   PUT api/employees/:id
// @desc    Update employee
// @access  Private
router.put('/:id', auth, async (req, res) => {
    try {
        const updatedEmployee = await Employee.findByIdAndUpdate(
            req.params.id, 
            { $set: req.body }, 
            { new: true }
        );
        res.json(updatedEmployee);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE api/employees/:id
// @desc    Delete employee
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        await Employee.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Employee removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
