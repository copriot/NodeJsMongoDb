const { Schema, model } = require("mongoose");
const validator = require("validator");
//kullanıcı sema
const userSchema = new Schema({
  name: {
    type: String,
    required: [true, "Kullanıcı isim değerine sahip olmalıdır"],
  },
  email: {
    type: String,
    required: [true, "Kullanıcı email değerine sahip olmalıdır"],
    unique: [true, "Bu eposta adresine ait kayıtlı bir hesap bulunmaktadır"],
    validate: [validator.isEmail, "Lütfen geçerli bir email giriniz."],
  },
  photo: {
    type: String,
    default: "...defaultPic.webp",
  },
  role: {
    type: String,
    enum: ["user", "guide", "lead-guide", "admin"],
    required: [true, "Kullanıcı rol değerine sahip olmalı"],
  },
  active: {
    type: Boolean,
    default: true,
  },
  password: {
    type: String,
    required: [true, "Kullanıcı şifre değerine sahip olmalıdır"],
    // minLength: [8, "Şifre en az 8 karakter içermelidir"],
    validate: [
      validator.isStrongPassword,
      "Şifre en az 8 karakter uzunluğunda olmalı ve küçük harf, büyük harf, rakam ve özel karakter içermelidir.",
    ],
  },
  passwordConfirm: {
    type: String,
    required: [true, "Lütfen şifrenizi onaylayın"],
    //custom validate
    validate: {
      validator: function (value) {
        return value === this.password;
      },
      message: "Onay şifreniz eşleşmiyor",
    },
  },
});

//kullanıcı modeli
const User = model("User", userSchema);

module.exports = User;
