const User = require("../models/userModel.js");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
// Token oluşturma fonksiyonu
const signToken = (user_id) => {
  return jwt.sign({ id: user_id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXP,
  });
};

// Token oluşturup response döndürme fonksiyonu
const createSendToken = (user, code, res) => {
  const token = signToken(user._id);

  // Cookie ayarları
  res.cookie("jwt", token, {
    expires: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 gün
    httpOnly: true, // XSS saldırılarına karşı koruma
    // secure: true, // sadece https'te çalışır (production'da açabilirsin)
  });

  //client'a gönderilen cevaptan şifreyi kaldır
  user.password = undefined;

  res.status(code).json({
    status: "success",
    token,
    data: {
      user,
    },
  });
};

//------------------AUTHORIZATION MIDDLEWARE---------------
//clientden gelen tokeni kontrol et

//geçerliyse route izin ver

//geçersizse hata gönder

exports.protect = async (req, res, next) => {
  try {
    let token = req.cookies.jwt || req.headers.authorization;

    // Header'dan tokenı ayrıştır
    if (token && token.startsWith("Bearer")) {
      token = token.split(" ")[1];
    }

    // Token yoksa
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "JWT token bulunamadı. Lütfen giriş yapın.",
      });
    }

    // Token doğrula
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      if (error.message === "jwt expired") {
        return res.status(403).json({
          success: false,
          message: "Oturumunuzun süresi doldu. Lütfen tekrar giriş yapın.",
        });
      }
      return res.status(400).json({
        success: false,
        message: "Gönderilen token geçersiz.",
      });
    }

    // Kullanıcı hala var mı kontrol et
    const currentUser = await User.findById(decoded.id);
    if (!currentUser.active) {
      return res.status(401).json({
        success: false,
        message: "Token sahibi kullanıcı artık mevcut değil.",
      });
    }
    if (currentUser.passChangedAt && decoded.iat) {
      //sifrenin ne zaman degistgini al
      const passChangedSeconds = parseInt(activeUser.passChangedAt.getTime() / 1000);
      //sifrenin degistirilme tarhi jwtnin olusturulma tarihinden büyükse hata gönder
      if (passChangedSeconds > decoded.iat) {
        return res
          .status(401)
          .json({ message: "Şifrenizi yakın zamanda değiştirdiniz tekrar giriş yapın" });
      }
    }

    // Kullanıcıyı req objesine ekle → sonraki middleware'lerde erişilir
    req.user = currentUser;

    //  kritik nokta → isteği devam ettir
    next();
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Yetkilendirme sırasında hata oluştu.",
      error: error.message,
    });
  }
};

// Kullanıcı kaydı
exports.signUp = async (req, res) => {
  try {
    const newUser = await User.create({
      name: req.body.name,
      email: req.body.email,
      password: req.body.password,
      passwordConfirm: req.body.passwordConfirm,
      role: req.body.role,
    });

    createSendToken(newUser, 201, res);
  } catch (error) {
    res.status(500).json({
      message: "Hesap oluşturulurken bir hata oluştu",
      error: error.message,
    });
  }
};

// Kullanıcı girişi
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1) Email ve şifre kontrolü
    if (!email || !password) {
      return res.status(400).json({ message: "Lütfen email ve şifre giriniz" });
    }

    // 2) Kullanıcı var mı
    const foundUser = await User.findOne({ email });
    if (!foundUser) {
      return res.status(404).json({ message: "Girdiğiniz mailde kullanıcı yok" });
    }

    // 3) Şifre doğru mu
    const isValid = await bcrypt.compare(password, foundUser.password);
    if (!isValid) {
      return res.status(401).json({ message: "Şifre hatalı" });
    }

    // 4) Token gönder
    createSendToken(foundUser, 200, res);
  } catch (error) {
    console.log(error);
    return res.status(400).json({
      message: "Giriş yaparken hata oluştu",
      error: error.message,
    });
  }
};

// Kullanıcı çıkışı
exports.logout = (req, res) => {
  res.clearCookie("jwt"); // Çıkışta cookie'yi sil
  res.status(200).json({ message: "Çıkış yapıldı", success: true });
};
