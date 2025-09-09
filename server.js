const mongoose = require("mongoose");
const app = require("./app.js");
require("dotenv").config();

//mongo veritabanı bağlantısı
mongoose
  .connect(`${process.env.DATABASE_URL}`)
  .then(() => console.log("😍VERİTABANINA BAGLANDIK"))
  .catch((err) => console.log("😭VERİTABANI BAĞLANTI HATASI", err));
app.listen(process.env.PORT, () => {
  console.log(`Server ${process.env.PORT} portunda calısmaya basladı`);
});

//koleksiyona kaydedilecek belgelerin özelliklerini belirle

// const userSchema = new mongoose.Schema({
//   name: String,
//   age: Number,
// });

//CRUD operasyonları için kullanılan Schema olustur

// const User = mongoose.model("User", userSchema);

// //User koleksiyonuna yeni belge ekle
// User.create({
//   name: "Ali",
//   age: 22,
// });
