const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { body } = require('express-validator');
const applicationController = require('../controllers/applicationController');

// Multer configuration for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
        cb(null, true);
    } else {
        cb(new Error('Only image files are allowed!'), false);
    }
};

const upload = multer({ 
    storage,
    fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 } // 5MB limit
});

// Validation rules
const applicationValidation = [
    body('studentName')
        .trim()
        .notEmpty().withMessage('Student name is required')
        .isLength({ max: 100 }).withMessage('Name cannot exceed 100 characters'),
    body('email')
        .trim()
        .notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Please enter a valid email'),
    body('phone')
        .trim()
        .notEmpty().withMessage('Phone number is required')
        .matches(/^[0-9]{10,15}$/).withMessage('Please enter a valid phone number'),
    body('college')
        .trim()
        .notEmpty().withMessage('College name is required'),
    body('course')
        .trim()
        .notEmpty().withMessage('Course/Internship field is required'),
    body('duration')
        .trim()
        .notEmpty().withMessage('Internship duration is required'),
    body('address')
        .trim()
        .notEmpty().withMessage('Address is required')
];

 router.post('/submit', upload.single('photo'), applicationValidation, applicationController.submitApplication);

// router.post('/submit', (req, res) => {

//     console.log('Route hit successfully');

//     res.json({
//         success: true,
//         message: 'Application submitted successfully'
//     });

// });

module.exports = router;
