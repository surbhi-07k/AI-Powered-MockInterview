const jwt=require('jsonwebtoken');
const crypto=require('crypto');
const User=require('../models/User');
const {Activity}=require('../models/Platform');
const {sendSecurityEmail}=require('../services/emailService');
const signToken=(id,sid)=>jwt.sign({id,sid},process.env.JWT_SECRET,{expiresIn:process.env.JWT_EXPIRE||'7d'});
const tokenHash=t=>crypto.createHash('sha256').update(t).digest('hex');
const strongPassword=p=>typeof p==='string'&&p.length>=10&&/[a-z]/.test(p)&&/[A-Z]/.test(p)&&/\d/.test(p)&&/[^A-Za-z0-9]/.test(p);
const device=req=>({ip:req.ip,userAgent:req.get('user-agent')||'Unknown device'});
const log=async(user,req,type,detail)=>{const d=device(req);await Activity.create({user:user._id,type,detail,ip:d.ip,userAgent:d.userAgent});};

exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide name, email and password'
      });
    }

    if (!strongPassword(password)) {
      return res.status(400).json({
        success: false,
        error: 'Use at least 10 characters with uppercase, lowercase, number and special character.'
      });
    }

    const cleanEmail = email.toLowerCase().trim();

    if (await User.exists({ email: cleanEmail })) {
      return res.status(400).json({
        success: false,
        alreadyRegistered: true,
        error: 'This email is already registered. Please log in instead.'
      });
    }

    const raw = crypto.randomBytes(32).toString('hex');

    const user = await User.create({
      name,
      email: cleanEmail,
      password,
      passwordChangedAt: new Date(),
      isEmailVerified: false,
      role:
        cleanEmail === String(process.env.ADMIN_EMAIL || '').toLowerCase()
          ? 'Administrator'
          : 'Student',
      emailVerificationTokenHash: tokenHash(raw),
      emailVerificationExpires: Date.now() + 24 * 60 * 60 * 1000
    });

    const link = `${process.env.CLIENT_URL || 'http://localhost:5173'}/verify-email?token=${raw}`;

    try {
      const emailSent = await sendSecurityEmail(
        cleanEmail,
        'Verify your InterviewAI account',
        `Hello ${name},\n\nVerify your email within 24 hours: ${link}`
      );

      return res.status(201).json({
        success: true,
        message: 'Verification email sent. Verify your email before signing in.',
        user: {
          id: user._id,
          name: user.name,
          email: user.email
        }
      });

    } catch (error) {
      console.error('Registration email delivery failed:', error.message);

      // Local development fallback only
      if (process.env.NODE_ENV !== 'production') {
        return res.status(201).json({
          success: true,
          message: 'Account created. Email delivery is unavailable in development. Use the verification link below.',
          user: {
            id: user._id,
            name: user.name,
            email: user.email
          },
          developmentVerificationLink: link,
          developmentVerificationToken: raw
        });
      }

      // In production, remove the newly created account if email delivery fails.
      await User.findByIdAndDelete(user._id);

      return res.status(503).json({
        success: false,
        error: 'Account registration could not be completed because the verification email could not be sent.'
      });
    }
  } catch (error) {
    console.error('Registration error:', error);

    return res.status(500).json({
      success: false,
      error: 'Registration failed. Please try again.'
    });
  }
};

exports.verifyEmail=async(req,res)=>{const raw=String(req.body.token||'');const user=await User.findOne({emailVerificationTokenHash:tokenHash(raw),emailVerificationExpires:{$gt:Date.now()}});if(!user)return res.status(400).json({success:false,error:'Verification link is invalid or expired.'});user.isEmailVerified=true;user.emailVerificationTokenHash=undefined;user.emailVerificationExpires=undefined;await user.save();res.json({success:true,message:'Email verified. You can now sign in.'});};

exports.resendVerification = async (req, res) => {
  try {
    const user = await User.findOne({
      email: String(req.body.email || '').toLowerCase().trim()
    });

    if (!user || user.isEmailVerified) {
      return res.json({
        success: true,
        message: 'If the account requires verification, a new link will be sent.'
      });
    }

    const raw = crypto.randomBytes(32).toString('hex');

    user.emailVerificationTokenHash = tokenHash(raw);
    user.emailVerificationExpires = Date.now() + 86400000;

    await user.save();

    const link = `${process.env.CLIENT_URL || 'http://localhost:5173'}/verify-email?token=${raw}`;

    try {
      await sendSecurityEmail(
        user.email,
        'Verify your InterviewAI account',
        `Verify within 24 hours: ${link}`
      );

      return res.json({
        success: true,
        message: 'Verification email sent.'
      });

    } catch (error) {
      console.error('Resend verification failed:', error.message);

      if (process.env.NODE_ENV !== 'production') {
        return res.json({
          success: true,
          message: 'Email delivery is unavailable. Use the development verification link.',
          developmentVerificationLink: link,
          developmentVerificationToken: raw
        });
      }

      return res.status(503).json({
        success: false,
        error: 'Unable to send verification email. Please try again later.'
      });
    }
  } catch (error) {
    console.error('Resend verification error:', error);

    return res.status(500).json({
      success: false,
      error: 'Unable to resend verification email.'
    });
  }
};

exports.login=async(req,res)=>{const {email,password}=req.body;if(!email||!password)return res.status(400).json({success:false,error:'Please provide email and password'});const cleanEmail=email.toLowerCase().trim();const user=await User.findOne({email:cleanEmail}).select('+password');if(!user)return res.status(404).json({success:false,notRegistered:true,error:'No account found with this email. Please register first.'});if(user.lockUntil&&user.lockUntil>Date.now())return res.status(423).json({success:false,error:`Account temporarily locked. Try again after ${new Date(user.lockUntil).toLocaleTimeString()}.`});const d=device(req);const match=await user.matchPassword(password);if(!match){user.failedLoginAttempts=(user.failedLoginAttempts||0)+1;user.loginHistory.push({...d,success:false,detail:'Invalid password'});if(user.failedLoginAttempts>=5)user.lockUntil=new Date(Date.now()+15*60*1000);await user.save();await log(user,req,'failed-login','Invalid password attempt');if(user.failedLoginAttempts===5)try{await sendSecurityEmail(user.email,'Security alert: account temporarily locked','Five failed login attempts were detected. Your account is locked for 15 minutes.');}catch(e){}return res.status(401).json({success:false,error:user.lockUntil?'Too many failed attempts. Account locked for 15 minutes.':'Incorrect password. Please verify your credentials.'});}if(!user.isEmailVerified)return res.status(403).json({success:false,emailNotVerified:true,error:'Please verify your email before signing in.'});const maxAgeDays=Number(process.env.PASSWORD_MAX_AGE_DAYS||90);if(user.passwordChangedAt&&Date.now()-new Date(user.passwordChangedAt).getTime()>maxAgeDays*86400000)return res.status(403).json({success:false,passwordUpdateRequired:true,error:`Your password is older than ${maxAgeDays} days. Reset it to continue.`});const priorSuccess=user.loginHistory.filter(x=>x.success).slice(-1)[0];const unusual=priorSuccess&&priorSuccess.ip&&priorSuccess.ip!==d.ip;user.failedLoginAttempts=0;user.lockUntil=undefined;const sid=crypto.randomUUID();user.activeSessionId=sid;user.loginHistory.push({...d,success:true,detail:'Successful login'});user.loginHistory=user.loginHistory.slice(-30);await user.save();await log(user,req,'login',unusual?'Successful login from a new IP address':'Successful login');if(unusual)try{await sendSecurityEmail(user.email,'Security alert: new sign-in location',`A sign-in to your account was detected from a new network address (${d.ip}). If this was not you, reset your password immediately.`);}catch(e){}const token=signToken(user._id,sid);res.json({success:true,token,user:{id:user._id,name:user.name,email:user.email,role:user.role,isEmailVerified:user.isEmailVerified}});};
exports.getMe=async(req,res)=>res.json({success:true,user:{id:req.user._id,name:req.user.name,email:req.user.email,role:req.user.role,isEmailVerified:req.user.isEmailVerified}});
exports.logout=async(req,res)=>{if(req.user.activeSessionId===req.sessionId){req.user.activeSessionId=undefined;await req.user.save();}res.json({success:true,message:'Signed out'});};
exports.sessions=async(req,res)=>res.json({success:true,sessions:req.user.activeSessionId?[{id:req.user.activeSessionId,current:true,device:req.get('user-agent')||'Current device',ip:req.ip,createdAt:req.user.loginHistory.filter(x=>x.success).slice(-1)[0]?.at}]:[]});
exports.revokeSessions=async(req,res)=>{req.user.activeSessionId=undefined;await req.user.save();res.json({success:true,message:'All sessions revoked. Sign in again.'});};
exports.activity=async(req,res)=>res.json({success:true,history:req.user.loginHistory.slice().reverse()});
exports.forgotPassword=async(req,res)=>{const user=await User.findOne({email:String(req.body.email||'').toLowerCase().trim()});if(!user)return res.json({success:true,message:'If the account exists, a reset link will be sent.'});const raw=crypto.randomBytes(32).toString('hex');user.passwordResetTokenHash=tokenHash(raw);user.passwordResetExpires=Date.now()+30*60*1000;await user.save();const link=`${process.env.CLIENT_URL||'http://localhost:5173'}/reset-password?token=${raw}`;try{const sent=await sendSecurityEmail(user.email,'Reset your InterviewAI password',`This link expires in 30 minutes: ${link}`);res.json({success:true,message:'If the account exists, a reset link will be sent.',...(!sent&&process.env.NODE_ENV!=='production'?{developmentResetToken:raw}:{})});}catch(e){res.status(503).json({success:false,error:e.message});}};
exports.resetPassword=async(req,res)=>{const {token,password}=req.body;if(!strongPassword(password))return res.status(400).json({success:false,error:'Password must be 10+ characters and include uppercase, lowercase, number and special character.'});const user=await User.findOne({passwordResetTokenHash:tokenHash(String(token||'')),passwordResetExpires:{$gt:Date.now()}}).select('+password');if(!user)return res.status(400).json({success:false,error:'Reset token is invalid or expired.'});user.password=password;user.passwordChangedAt=new Date();user.passwordResetTokenHash=undefined;user.passwordResetExpires=undefined;user.activeSessionId=undefined;await user.save();res.json({success:true,message:'Password updated. Please sign in again.'});};
exports.updatePassword=async(req,res)=>{const {currentPassword,newPassword}=req.body;const user=await User.findById(req.user._id).select('+password');if(!await user.matchPassword(currentPassword||''))return res.status(401).json({success:false,error:'Current password is incorrect.'});if(!strongPassword(newPassword))return res.status(400).json({success:false,error:'New password must be 10+ characters and include uppercase, lowercase, number and special character.'});user.password=newPassword;user.passwordChangedAt=new Date();user.activeSessionId=undefined;await user.save();res.json({success:true,message:'Password changed. Sign in again on this device.'});};
