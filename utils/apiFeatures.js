//filtreleme,sayfalama,sıralama,alan limitleme gibi özellikleri proje içinde ihtiyaç olan heryerde kod tekrarına düşmeden kullanılabilmesi için yeniden kullanılabilir bir class

class APIFeatures {
  constructor(query, params, formattedParams) {
    this.query = query; //sorgu
    this.params = params; //parametreler
    this.formattedParams = formattedParams; //mwden gelen filtreleme için parametreler
  }
  filter() {
    this.query = this.query.find(this.formattedParams);
    return this;
  }
  sort() {
    if (this.params.sort) {
      //eğer sort parametresi varsa ona göre sırala yoksa en yeniyi en basa koy
      const sortBy = this.params.sort.split(",").join(" ");
      this.query = this.query.sort(sortBy);
    } else {
      this.query = this.query.sort("-createdAt");
    }
    return this;
  }
  limit() {
    //eğer fields parametresi varsa limitle
    if (this.params.fields) {
      const fields = this.params.fields.split(",").join(" ");
      this.query.select(fields);
    }
    return this;
  }
  pagination() {
    //pagination - sayfalama

    const page = Number(this.params.page) || 1; //istenen sayfa
    const limit = Number(this.params.limit) || 10; //sayfa basına eleman sayısı
    const skip = (page - 1) * limit; //limit çalışmadan önce atlanacak eleman sayısı
    this.query = this.query.skip(skip).limit(limit);

    return this;
  }
}
module.exports = APIFeatures;
