const express = require('express');
const router = express.Router();
const { validateBody } = require('../middlewares/validate');
const {z} = require('zod');
const authController = require('../controllers/authController');


const authSchema = z.object({
    email: z.string().email({message: 'Invalid email format'}),
    password: z.string.min(6, {message: 'Password must be of min 6 characters'})
});

router.post('/signup', validateBody(authSchema), authController.signUp);
router.post('/login', validateBody(authSchema), authController.login);

module.exports = router;