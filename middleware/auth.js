const isAuthenticated = (req, res, next) => {
    if (req.session && req.session.isAdmin) {
        return next();
    }
    
    // Check if it's an API request
    if (req.xhr || req.headers.accept?.indexOf('json') > -1) {
        return res.status(401).json({ 
            success: false, 
            message: 'Unauthorized. Please login.' 
        });
    }
    
    res.redirect('/admin/login');
};

module.exports = { isAuthenticated };
