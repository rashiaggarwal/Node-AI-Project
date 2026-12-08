const authService = require('../services/authService');

const signUp = async (req, res, next) => {
    try {
        const {email, password} = req.body;
        const user = await authService.registerUser(email, password);

        res.status(200).json({
            success: true,
            message: 'User registered successfully',
            data: user
        });
    } catch(err) {
        next(err);
    }
}

const login = async (req, res, next) => {
    try {
        const {email, password} = req.body;
        const {accessToken, refreshToken} = await authService.loginUser(email, password);

        res.status(200). json({
            success: true,
            message: 'Login successful',
            accessToken,
            refreshToken,
            user
        })
    } catch(err) {
        next(err);
    }
}

module.exports = {
    signUp,
    login
};