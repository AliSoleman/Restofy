import mongoose from "mongoose";

const RestaurantSchema = new mongoose.Schema(
  {
    ////////////////////
    metadata: {
        customer_email: {
            type: String,
            //required: true,
            unique: true,
            trim: true,
            lowercase: true,
            match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
        },
    },
    subscriptionId: {
        type: String,
        //required: true
    },
    isActive: {
        type: Boolean,
        default: false
    },
    /////////////////////////////
    name: {
      type: String,
      //required: true,
      unique: true
    },
    email : {
     type : String
    },
    logo: {
      type: String,
      default: ""
    },
    rate : {
      type : Number ,
      default : 0
    },
    info: {
      type: String,
      default: ""
    },
    open: {
      type: Boolean,
      default: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    time: {
      type: Date,
    },
  },
  { timestamps: true } // Added timestamps option
);
const Restaurant = mongoose.models.Restaurant || mongoose.model("Restaurant", RestaurantSchema);

export default Restaurant;