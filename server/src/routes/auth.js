import {Router} from 'express';
import {verifyUserCredentials} from '../data/users.js';
import {requireAuth} from '../middleware/auth.js';
import {loginRateLimiter} from '../middleware/rateLimit.js';

const router = Router();

router.post('/login', loginRateLimiter, async (req, res, next) => {
  try {
    const {email, password} = req.body ?? {};
    const user = await verifyUserCredentials(email, password);
    req.session.user = user;
    res.json({user});
  } catch (error) {
    next(error);
  }
});

router.post('/logout', (req, res, next) => {
  if (!req.session) {
    return res.json({loggedOut: true});
  }
  return req.session.destroy((err) => {
    if (err) {
      return next(err);
    }
    res.clearCookie('tabletap.sid');
    return res.json({loggedOut: true});
  });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({user: req.session.user});
});

export default router;
