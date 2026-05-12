const Application = require('../models/Application');
const { validationResult } = require('express-validator');

// Submit new application
exports.submitApplication = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                success: false, 
                errors: errors.array() 
            });
        }

        const { studentName, email, phone, college, course, duration, address } = req.body;
        
        // Check for existing application with same email
        const existingApplication = await Application.findOne({ 
            email: email.toLowerCase(),
            status: { $in: ['pending', 'approved'] }
        });
        
        if (existingApplication) {
            return res.status(400).json({ 
                success: false, 
                message: 'An application with this email already exists.' 
            });
        }

        const applicationData = {
            studentName,
            email: email.toLowerCase(),
            phone,
            college,
            course,
            duration,
            address,
            photo: req.file ? `/uploads/${req.file.filename}` : null
        };

        const application = new Application(applicationData);
        await application.save();

        res.status(201).json({ 
            success: true, 
            message: 'Application submitted successfully! You will be notified once reviewed.',
            applicationId: application._id
        });
    } catch (error) {
        console.error('Application submission error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to submit application. Please try again.' 
        });
    }
};
