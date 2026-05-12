const Application = require('../models/Application');
const { generateCertificateNumber } = require('../utils/certificateGenerator');
const XLSX = require('xlsx');

// Admin login
exports.login = (req, res) => {
    const { username, password } = req.body;
    
    if (username === process.env.ADMIN_USERNAME && password === process.env.ADMIN_PASSWORD) {
        req.session.isAdmin = true;
        res.json({ success: true, message: 'Login successful' });
    } else {
        res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
};

// Admin logout
exports.logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ success: false, message: 'Logout failed' });
        }
        res.json({ success: true, message: 'Logged out successfully' });
    });
};

// Get all applications with pagination and filters
exports.getApplications = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const status = req.query.status || 'all';
        const search = req.query.search || '';

        let query = {};
        
        if (status !== 'all') {
            query.status = status;
        }
        
        if (search) {
            query.$or = [
                { studentName: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { college: { $regex: search, $options: 'i' } },
                { certificateNo: { $regex: search, $options: 'i' } }
            ];
        }

        const applications = await Application.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Application.countDocuments(query);
        
        // Get stats
        const stats = {
            total: await Application.countDocuments(),
            approved: await Application.countDocuments({ status: 'approved' }),
            pending: await Application.countDocuments({ status: 'pending' }),
            rejected: await Application.countDocuments({ status: 'rejected' })
        };

        res.json({
            success: true,
            applications,
            pagination: {
                current: page,
                pages: Math.ceil(total / limit),
                total,
                limit
            },
            stats
        });
    } catch (error) {
        console.error('Get applications error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch applications' });
    }
};

// Approve application
exports.approveApplication = async (req, res) => {
    try {
        const { id } = req.params;
        
        const application = await Application.findById(id);
        if (!application) {
            return res.status(404).json({ success: false, message: 'Application not found' });
        }
        
        if (application.status === 'approved') {
            return res.status(400).json({ success: false, message: 'Application already approved' });
        }

        const certificateNo = await generateCertificateNumber();
        
        application.status = 'approved';
        application.certificateNo = certificateNo;
        application.issueDate = new Date();
        application.rejectionReason = null;
        await application.save();

        res.json({ 
            success: true, 
            message: 'Application approved successfully',
            certificateNo
        });
    } catch (error) {
        console.error('Approve application error:', error);
        res.status(500).json({ success: false, message: 'Failed to approve application' });
    }
};

// Reject application
exports.rejectApplication = async (req, res) => {
    try {
        const { id } = req.params;
        const { reason } = req.body;
        
        const application = await Application.findById(id);
        if (!application) {
            return res.status(404).json({ success: false, message: 'Application not found' });
        }

        application.status = 'rejected';
        application.rejectionReason = reason || 'Application rejected by admin';
        application.certificateNo = null;
        application.issueDate = null;
        await application.save();

        res.json({ success: true, message: 'Application rejected' });
    } catch (error) {
        console.error('Reject application error:', error);
        res.status(500).json({ success: false, message: 'Failed to reject application' });
    }
};

// Delete application
exports.deleteApplication = async (req, res) => {
    try {
        const { id } = req.params;
        
        const application = await Application.findByIdAndDelete(id);
        if (!application) {
            return res.status(404).json({ success: false, message: 'Application not found' });
        }

        res.json({ success: true, message: 'Application deleted successfully' });
    } catch (error) {
        console.error('Delete application error:', error);
        res.status(500).json({ success: false, message: 'Failed to delete application' });
    }
};

// Get single application
exports.getApplication = async (req, res) => {
    try {
        const { id } = req.params;
        
        const application = await Application.findById(id);
        if (!application) {
            return res.status(404).json({ success: false, message: 'Application not found' });
        }

        res.json({ success: true, application });
    } catch (error) {
        console.error('Get application error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch application' });
    }
};

// Export to Excel
exports.exportToExcel = async (req, res) => {
    try {
        const status = req.query.status || 'all';
        let query = {};
        
        if (status !== 'all') {
            query.status = status;
        }

        const applications = await Application.find(query).sort({ createdAt: -1 });
        
        const data = applications.map(app => ({
            'Student Name': app.studentName,
            'Email': app.email,
            'Phone': app.phone,
            'College': app.college,
            'Course': app.course,
            'Duration': app.duration,
            'Address': app.address,
            'Status': app.status.toUpperCase(),
            'Certificate No': app.certificateNo || 'N/A',
            'Issue Date': app.issueDate ? app.issueDate.toLocaleDateString() : 'N/A',
            'Applied On': app.createdAt.toLocaleDateString()
        }));

        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Applications');

        const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
        
        res.setHeader('Content-Disposition', `attachment; filename=applications-${Date.now()}.xlsx`);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.send(buffer);
    } catch (error) {
        console.error('Export error:', error);
        res.status(500).json({ success: false, message: 'Failed to export data' });
    }
};

// Check auth status
exports.checkAuth = (req, res) => {
    res.json({ success: true, authenticated: true });
};
