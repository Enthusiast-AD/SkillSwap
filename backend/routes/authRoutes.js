import express from 'express';
import passport from 'passport';
import { register, login, googleAuthCallback } from '../controllers/authController.js';
import { authLimiter } from '../middlewares/rateLimiter.js';
import { registerValidation, loginValidation } from '../middlewares/validation.js';

const router = express.Router();

router.post('/register', authLimiter, registerValidation, register);
router.post('/login', authLimiter, loginValidation, login);

const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

const ensureGoogleConfigured = (req, res, next) => {
    if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
        return res.redirect(`${clientUrl}/login?error=oauth_unavailable`);
    }
    next();
};

router.get('/google', ensureGoogleConfigured, passport.authenticate('google', { 
    scope: ['profile', 'email'] 
}));

router.get('/google/callback', 
    ensureGoogleConfigured,
    passport.authenticate('google', { failureRedirect: `${clientUrl}/login?error=oauth_failed`, session: false }),
    googleAuthCallback
);

export default router;
