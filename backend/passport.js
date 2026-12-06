import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { prisma } from './db/index.js';
import dotenv from 'dotenv';

dotenv.config({ path: './.env' });

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(new GoogleStrategy({
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "/api/auth/google/callback",
      proxy: true // Important for cloud deployments (Render, Heroku, etc.) to handle HTTPS correctly
    },
    async function(accessToken, refreshToken, profile, cb) {
      try {
          const email = profile.emails?.[0]?.value?.toLowerCase();
          const avatar = profile.photos?.[0]?.value ?? null;
          if (!email) {
              return cb(new Error('Google account has no email address'), null);
          }

          let user = await prisma.user.findUnique({ where: { googleId: profile.id } });

          if (!user) {
              user = await prisma.user.findUnique({ where: { email } });

              if (user) {
                  user = await prisma.user.update({
                      where: { id: user.id },
                      data: { googleId: profile.id, avatar: user.avatar || avatar }
                  });
              } else {
                  user = await prisma.user.create({
                      data: {
                          name: profile.displayName || email.split('@')[0],
                          email,
                          googleId: profile.id,
                          avatar,
                          credits: 60,
                          password: null
                      }
                  });
              }
          }

          if (user.banned) {
              return cb(null, false, { message: 'Account suspended' });
          }

          return cb(null, user);
      } catch (err) {
          return cb(err, null);
      }
    }
  ));
}

// Serialize/Deserialize is not strictly needed for JWT stateless auth in the callback
// But Passport might complain without it if session support is enabled somewhere (though we use session: false)
passport.serializeUser((user, done) => {
    done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
    const user = await prisma.user.findUnique({ where: { id } });
    done(null, user);
});
