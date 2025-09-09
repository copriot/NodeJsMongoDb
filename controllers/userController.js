//get-all
exports.getAllUsers = (req, res) => {
  res.status(200).json("getAllUsers çalıştı");
};
//post
exports.createUser = (req, res) => {
  res.status(200).json("createUser çalıştı");
};
//getById
exports.getUser = (req, res) => {
  res.status(200).json("getUser çalıştı");
};
//put-patch-id
exports.updateUser = (req, res) => {
  res.status(200).json("PutUpdate çalıştı");
};
//delete-id
exports.deleteUser = (req, res) => {
  res.status(200).json("deleteUser çalıştı");
};
