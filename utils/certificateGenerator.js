const Application = require('../models/Application');

const generateCertificateNumber = async () => {
    const year = new Date().getFullYear();
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let certificateNo;
    let isUnique = false;
    
    while (!isUnique) {
        let randomPart = '';
        for (let i = 0; i < 6; i++) {
            randomPart += characters.charAt(Math.floor(Math.random() * characters.length));
        }
        certificateNo = `INT-${year}-${randomPart}`;
        
        // Check if certificate number already exists
        const existing = await Application.findOne({ certificateNo });
        if (!existing) {
            isUnique = true;
        }
    }
    
    return certificateNo;
};

module.exports = { generateCertificateNumber };
