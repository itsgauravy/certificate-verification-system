const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
    studentName: {
        type: String,
        required: [true, 'Student name is required'],
        trim: true,
        maxlength: [100, 'Name cannot exceed 100 characters']
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        trim: true,
        lowercase: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    phone: {
        type: String,
        required: [true, 'Phone number is required'],
        trim: true,
        match: [/^[0-9]{10,15}$/, 'Please enter a valid phone number']
    },
    college: {
        type: String,
        required: [true, 'College name is required'],
        trim: true,
        maxlength: [200, 'College name cannot exceed 200 characters']
    },
    course: {
        type: String,
        required: [true, 'Course/Internship field is required'],
        trim: true,
        maxlength: [100, 'Course name cannot exceed 100 characters']
    },
    duration: {
        type: String,
        required: [true, 'Internship duration is required'],
        trim: true
    },
    address: {
        type: String,
        required: [true, 'Address is required'],
        trim: true,
        maxlength: [500, 'Address cannot exceed 500 characters']
    },
    photo: {
        type: String,
        default: null
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    },
    certificateNo: {
        type: String,
        unique: true,
        sparse: true,
        default: null
    },
    issueDate: {
        type: Date,
        default: null
    },
    rejectionReason: {
        type: String,
        default: null
    }
}, {
    timestamps: true
});

// Index for faster searches
applicationSchema.index({ certificateNo: 1 });
applicationSchema.index({ email: 1 });
applicationSchema.index({ status: 1 });
applicationSchema.index({ studentName: 'text', email: 'text', college: 'text' });

module.exports = mongoose.model('Application', applicationSchema);
