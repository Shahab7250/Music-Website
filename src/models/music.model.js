const mongoose=require('mongoose');



const musicSchema=new mongoose.Schema({
    uri:{
        type: String,
        required: true,
    },
    title:{
        type: String,
        required: true,
    },
    artistName: {
        type: String,
        default: "",
    },
    coverImage: {
        type: String,
        default: "",
    },
    artist:{
         type: mongoose.Schema.Types.ObjectId,
         ref: "user",
         required: true,
    },
    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
    }],
    playCount: {
        type: Number,
        default: 0,
    }
}, { timestamps: true })

musicSchema.index({ title: 1 });
musicSchema.index({ artist: 1 });

const musicModel=mongoose.model("music", musicSchema)

module.exports=musicModel;