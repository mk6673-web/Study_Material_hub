// seed simple resources into MongoDB for testing
const mongoose = require('mongoose');
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/studyhub_v2';
mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(()=> seed()).catch(console.error);
const Resource = mongoose.model('Resource', new mongoose.Schema({
  title:String, description:String, type:String, subject:String, semester:String,
  fileUrl:String, fileName:String, filePath:String, fileType:String, uploader:String, uploadDate:Date, downloads:Number
}));
async function seed(){
  await Resource.deleteMany({});
  await Resource.create([
    { title:'Arrays & Linked Lists - Notes', description:'Comprehensive handwritten notes', type:'notes', subject:'Data Structures', semester:'3', fileUrl:'', uploader:'Mishu', uploadDate:new Date(), downloads:120 },
    { title:'DBMS PYQ 2023', description:'Previous year paper with solutions', type:'pyq', subject:'DBMS', semester:'4', fileUrl:'', uploader:'Shlok', uploadDate:new Date(), downloads:220 }
  ]);
  console.log('Seed complete'); process.exit(0);
}
