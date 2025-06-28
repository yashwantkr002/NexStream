import mongoose,{Schema,model} from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const videoSchema=new Schema({

    title:{
        type:String,
        required:true,
        trim:true,
        maxlength:100,
    },
    description:{
        type:String,
        required:true,
        trim:true,
        maxlength:5000,
    },  
    thumbnail:{
        type:String,
        required:true,
    },
    videoUrl:{
        type:String,
        required:true,
    },
    category:{
        type:String,
        required:true,
        enum:["Music", "Gaming", "Education", "Entertainment", "News", "Sports", "Technology", "Lifestyle", "Travel", "Food"],
    },
    tags:[{
        type:String,
        trim:true,
    }],
    views:{
        type:Number,
        default:0,
    },
    likes:{
        type:Number,
        default:0,
    },
    dislikes:{
        type:Number,
        default:0,
    },
    user:{
        type:Schema.Types.ObjectId,
        ref:"User",
        required:true,
    },
    comments:[{
        type:Schema.Types.ObjectId,
        ref:"Comment",
    }],
    isPublic:{
        type:Boolean,
        default:true,
    },
    duration: {
        type: Number, // duration in seconds
        required: false,
        default: 0,
    },
    
    

},
{
    timestamps:true, 
   }
);

videoSchema.plugin(mongooseAggregatePaginate);

export const Video=model("Video",videoSchema);