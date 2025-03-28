import mongoose from "mongoose"
const connect = async() => {
    // Singleton
    if ( mongoose.connections[0].readyState )  return ;
    try{
        await mongoose.connect(process.env.MONGO_DB, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
          });
          console.log("Mongo Connection successfully established.");
    }
    catch (error) {
        console.log(error);
        throw new Error("Error connecting to Mongoose");
    }
}
export default connect;