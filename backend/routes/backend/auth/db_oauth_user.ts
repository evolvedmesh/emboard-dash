import mongoose from 'mongoose';

const userCol = new mongoose.Schema({
  discordId : {type : String, required : true},
  username : {type : String, required : true},
  email: {type: String, required: true},
  avatar: {type: String, required : false, default: null},
  lastLogin: {type: Date, required: false, default: Date.now()},
  guilds: {type: Array, required: false, default: null},
});

const mngseAuthUser = mongoose.model('oauth2_user', userCol);
export default mngseAuthUser;