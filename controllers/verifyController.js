const Application = require('../models/Application');

exports.verifyCertificate = async (req, res) => {
    try {
        const { certificateNo } = req.params;
        
        if (!certificateNo || certificateNo.trim() === '') {
            return res.status(400).json({ 
                success: false, 
                message: 'Certificate number is required' 
            });
        }

        const application = await Application.findOne({ 
            certificateNo: certificateNo.toUpperCase().trim(),
            status: 'approved'
        });

        if (!application) {
            return res.status(404).json({ 
                success: false, 
                message: 'Certificate not found. Please check the certificate number and try again.',
                verified: false
            });
        }

        res.json({
            success: true,
            verified: true,
            certificate: {
                studentName: application.studentName,
                certificateNo: application.certificateNo,
                course: application.course,
                college: application.college,
                duration: application.duration,
                issueDate: application.issueDate,
                companyName: 'TechCorp Solutions Pvt. Ltd.'
            }
        });
    } catch (error) {
        console.error('Verification error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Verification failed. Please try again.' 
        });
    }
};
