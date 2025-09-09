const User = require("../models/userModel.js");

exports.signUp = async (req, res) => {
  try {
    const newUser = await User.create({
      name: req.body.name,
      email: req.body.email,
      password: req.body.password,
      passwordConfirm: req.body.passwordConfirm,
      role: req.body.role,
    });
    res.status(200).json({ message: "Hesabınız başarıyla oluşturuldu", data: newUser });
  } catch (error) {
    res.status(500).json({
      message: "Hesap oluşturulurken bir hata oluştu",
      error: error.message,
    });
  }
};
exports.login = (req, res) => {
  res.status(200).json({ message: "giriş yapıldı" });
};
exports.logout = (req, res) => {
  res.status(200).json({ message: "çıkış yapıldı" });
};
