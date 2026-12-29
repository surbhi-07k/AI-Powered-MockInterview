const mongoose = require('mongoose');
const CompanyInterviewSchema = new mongoose.Schema({
  user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},
  company:{type:String,required:true}, companyType:String, round:String, difficulty:String, criteria:[String],
  questions:[{question:String,answer:String,score:Number,feedback:String}],
  overallScore:{type:Number,default:0}, expectedScore:{type:Number,default:70}, verdict:String, feedback:String, createdAt:{type:Date,default:Date.now}
});
const ChallengeSchema = new mongoose.Schema({
  key:{type:String,unique:true,index:true}, title:String, category:{type:String,enum:['HR','Technical','Aptitude','Domain-Specific']},
  prompt:String, difficulty:String, period:{type:String,enum:['daily','weekly']}, activeUntil:Date
});
const ChallengeAttemptSchema = new mongoose.Schema({
  user:{type:mongoose.Schema.Types.ObjectId,ref:'User',index:true}, challenge:{type:mongoose.Schema.Types.ObjectId,ref:'Challenge'},
  answer:String, score:Number, feedback:String, completedAt:{type:Date,default:Date.now}
});
const MentorFeedbackSchema = new mongoose.Schema({student:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},mentor:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},message:{type:String,required:true,maxlength:5000},createdAt:{type:Date,default:Date.now}});
const RankHistorySchema = new mongoose.Schema({user:{type:mongoose.Schema.Types.ObjectId,ref:'User',index:true},rank:Number,score:Number,completed:Number,recordedAt:{type:Date,default:Date.now}});
const ActivitySchema = new mongoose.Schema({user:{type:mongoose.Schema.Types.ObjectId,ref:'User',index:true},type:String,detail:String,ip:String,userAgent:String,createdAt:{type:Date,default:Date.now}});
module.exports={CompanyInterview:mongoose.model('CompanyInterview',CompanyInterviewSchema),Challenge:mongoose.model('Challenge',ChallengeSchema),ChallengeAttempt:mongoose.model('ChallengeAttempt',ChallengeAttemptSchema),Activity:mongoose.model('Activity',ActivitySchema),RankHistory:mongoose.model('RankHistory',RankHistorySchema),MentorFeedback:mongoose.model('MentorFeedback',MentorFeedbackSchema)};
