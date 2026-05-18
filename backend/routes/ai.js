const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

// @route   POST api/ai/recommend
// @desc    Get AI recommendations for an employee
// @access  Private
router.post('/recommend', auth, async (req, res) => {
    const { employees } = req.body;

    if (!employees || !Array.isArray(employees) || employees.length === 0) {
        return res.status(400).json({ msg: 'Please provide an array of employees' });
    }

    try {
        const prompt = `
        You are an expert HR AI assistant. Analyze the following employee data and provide:
        1. Promotion Recommendation (Should they be promoted?)
        2. Employee Ranking (if multiple employees are provided, rank them based on performance, skills, and experience)
        3. Training Suggestions (What skills should they improve?)
        4. AI Feedback Generation (General feedback for their career growth)

        Employee Data:
        ${JSON.stringify(employees, null, 2)}
        
        Respond in a clear, structured Markdown format with headings for each employee and an overall ranking section if there are multiple employees.
        `;

        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'google/gemini-2.5-flash', // Using a fast/compatible model
                messages: [{ role: 'user', content: prompt }]
            })
        });

        const data = await response.json();

        if (data.choices && data.choices.length > 0) {
            res.json({ recommendation: data.choices[0].message.content });
        } else {
            console.error('AI API Error:', data);
            res.status(500).json({ msg: 'Failed to generate recommendation', details: data });
        }

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
