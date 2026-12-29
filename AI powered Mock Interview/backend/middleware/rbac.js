const ROLE_PERMISSIONS={
  Student:['interview:practice','reports:view','challenges:participate'],
  Mentor:['interview:practice','reports:view','challenges:participate','students:review','feedback:provide'],
  Administrator:['interview:practice','reports:view','challenges:participate','students:review','feedback:provide','platform:manage','users:manage','activity:view']
};
const hasPermission=(user,permission)=>{const base=ROLE_PERMISSIONS[user?.role||'Student']||[];const custom=Array.isArray(user?.permissions)?user.permissions:[];return base.includes(permission)||custom.includes(permission);};
const allowRoles=(...roles)=>(req,res,next)=>{if(!req.user||!roles.includes(req.user.role||'Student'))return res.status(403).json({success:false,error:'You do not have permission to perform this action.'});next();};
const requirePermission=permission=>(req,res,next)=>{if(!req.user||!hasPermission(req.user,permission))return res.status(403).json({success:false,error:`Missing required permission: ${permission}`});next();};
module.exports={allowRoles,requirePermission,hasPermission,ROLE_PERMISSIONS};
