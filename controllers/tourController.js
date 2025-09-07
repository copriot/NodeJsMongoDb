const Tour = require("../models/tourModel.js");
const APIFeatures = require("../utils/apiFeatures.js");

//spesifik filtrelemeyi uç olarak hazırla
exports.aliasTopTours = (req, res, next) => {
  req.query.sort = "-ratingsAverage,-ratingsQuantity";
  req.query.fields = "name,price,ratingsAverage,summary,difficulty";
  req.query["price[lte]"] = 1200;
  req.query.limit = 5;
  next();
};

//zorluk seviyesine göre tur istatistikleri
exports.getTourStats = async (req, res) => {
  const stats = await Tour.aggregate([
    //1. yalnızca 4.0 üzeri puana sahip turları filtrele
    {
      $match: { ratingsAverage: { $gte: 4.3 } },
    },
    //2. turları zorluk seviyesine göre grupla ve istatistikleri hesapla
    {
      $group: {
        _id: "$difficulty",
        count: { $sum: 1 },
        avgRating: { $avg: "$ratingsAverage" },
        avgPrice: { $avg: "$price" },
        minPrice: { $min: "$price" },
        maxPrice: { $max: "$price" },
      },
    },
    //ortalama fiyata göre artan sıralama
    { $sort: { avgPrice: 1 } },
    //ortalama fiyata göre 500den büyük olanları kaldı
    { $match: { avgPrice: { $gte: 500 } } },
  ]);
  res.status(200).json({
    message: "Rapor oluşturuldu",
    count: stats.length,
    stats, //istatistikleri döndür
  });
};

//yıla göre aylık tur istatistiklerini hesapla
exports.getMonthlyPlan = async (req, res) => {
  const year = Number(req.params.year);
  const stats = await Tour.aggregate([
    //1.adım:startsdates dizisini açarak her tarihini ayrı bir belge haline getir
    {
      $unwind: {
        path: "$startDates",
      },
    },
    //2. yalnızca belirlenen yıl içerisindeki turları seç
    {
      $match: {
        startDates: {
          $gte: new Date(`${year}-01-01`), //yılın basından itibaren
          $lte: new Date(`${year}-12-31`), //yılın sonuna kadar olanları filtrele
        },
      },
    },
    //3 turları aylara göre grupla ve istatistikleri hesapla
    {
      $group: {
        _id: { $month: "$startDates" },
        count: { $sum: 1 }, //her ay kaç tur oldugunu hesapla
      },
    },

    //4 yeni bir alan ekleyerek ay bilgisini düzenle

    {
      $addFields: {
        month: "$_id", //id yerine month alanu ekle
      },
    },
    //5. gereksiz veriyi kaldır
    {
      $project: { _id: 0 },
    },

    //6. adım aylara göre artan sıralama yap
    { $sort: { month: 1 } },
  ]);
  res.status(200).json({
    message: `${year} yılı için aylık plan oluşturuldu`,
    stats,
  });
};

exports.getAllTours = async (req, res) => {
  try {
    //1 APIFeatures classından örnek al
    const features = new APIFeatures(Tour.find(), req.query, req.formattedQuery)
      .filter()
      .sort()
      .limit()
      .pagination();
    const tours = await features.query;
    res.status(200).json({ message: "Turlar alındı", results: tours.length, tours });
  } catch (error) {
    res.status(400).json({
      message: "Turlar getirilirken hata oluştu",
      error: error.message,
    });
  }
};

exports.createTour = async (req, res) => {
  try {
    const newTour = await Tour.create(req.body);
    res.status(201).json({ message: "Yeni tur oluşturuldu", tour: newTour });
  } catch (error) {
    res
      .status(400)
      .json({ message: "Yeni tur oluşturulurken hata oluştu", error: error.message });
  }
};

exports.getTour = async (req, res) => {
  console.log(req.params.id);
  try {
    const tour = await Tour.findById(req.params.id);
    res.status(201).json({ message: `${req.params.id}'li tur alındı`, tour });
  } catch (error) {
    res
      .status(400)
      .json({ message: "Tur bilgisi alınırken hata oluştur", error: error.message });
  }
};

exports.updateTour = async (req, res) => {
  try {
    const updatedTour = await Tour.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res
      .status(200)
      .json({ message: `${req.params.id}li tur güncellendi`, tour: updatedTour });
  } catch (error) {
    res.status(400).json({
      message: `${req.params.id}'li tur güncellenirken hata oluştu`,
      error: error.message,
    });
  }
};

exports.deleteTour = async (req, res) => {
  try {
    await Tour.findByIdAndDelete(req.params.id);
    res.status(204).json({ message: "Tur silindi" });
  } catch (error) {
    res.status(400).json({
      message: `${req.params.id}li tur silindi`,
      error: error.message,
    });
  }
};
