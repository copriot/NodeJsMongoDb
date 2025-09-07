const fs = require("fs");
const Tour = require("../../models/tourModel.js");
const mongoose = require("mongoose");
require("dotenv").config();
//gelistirme asamasında mongodaki veriler çok bozulur databasedeki verileri silip json dosyasındaki verileri tekrar aktar

const data = JSON.parse(fs.readFileSync(`${__dirname}/tours-simple.json`));

mongoose
  .connect(`${process.env.DATABASE_URL}`)
  .then(() => console.log("😍VERİTABANINA BAGLANDIK"))
  .catch((err) => console.log("😭VERİTABANI BAĞLANTI HATASI", err));

//1-)devdata klasöründeki json dosylarından verileri alıp mongodbye aktar
const importData = async () => {
  try {
    await Tour.create(data, { validateBeforeSave: false });
    console.log("Json verileri koleksiyona aktarıldı");
  } catch (error) {
    console.log("veriler eklenirken HATA", error);
  }
  process.exit();
};

//mongodbdeki dataları sil

const deleteData = async () => {
  try {
    await Tour.deleteMany();
    console.log("veriler siliniyor");
  } catch (error) {
    console.log(error);
  }
  process.exit();
};

console.log(process.argv);
//node la copyrelativepath  deyip aldıgın yola bosluk bırakıp --import ve --delete argvlerini ekle sonrada bu argümanları çalıştır databasin bozuldugunda
//komutun sonuna eklenen argümana göre çalısacak fonksiyonlar
if (process.argv.includes("--import")) {
  importData();
} else if (process.argv.includes("--delete")) {
  deleteData();
}
