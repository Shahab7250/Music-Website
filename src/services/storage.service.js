const ImageKit=require("@imagekit/nodejs").default

const ImageKitClient=new ImageKit({
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
})

async function uploadFile(file){
    const result=await ImageKitClient.files.upload({
        file,
        fileName: "music_"+Date.now(),
        folder: "complete-backend/music"
    })
    return result;
}

async function uploadImage(file){
    const result=await ImageKitClient.files.upload({
        file,
        fileName: "cover_"+Date.now(),
        folder: "complete-backend/covers"
    })
    return result;
}

module.exports={uploadFile, uploadImage}