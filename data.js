// =====================================================================
//  DANH SÁCH MÓN ĂN
//  Muốn thêm món: bỏ ảnh vào thư mục image/ rồi thêm 1 dòng vào FOODS.
//  Mỗi món gắn được nhiều thể loại, dùng các mã trong CATEGORIES bên dưới.
// =====================================================================

const CATEGORIES = [
  { id: "nuoc",  label: "Đồ nước", icon: "🍜" },
  { id: "nong",  label: "Đồ nóng", icon: "♨️" },
  { id: "lanh",  label: "Đồ lạnh", icon: "🧊" },
  { id: "kho",   label: "Đồ khô",  icon: "🍗" },
  { id: "lau",   label: "Lẩu",     icon: "🫕" },
  { id: "nuong", label: "Nướng",   icon: "🍖" },
];

const FOODS = [
  { name: "Bún bò",         image: "image/Bún bò.jpg",         categories: ["nuoc", "nong"] },
  { name: "Cửu Vân Long",   image: "image/Cửu vân long.jpg",   categories: ["lau", "nong"] },
  { name: "Gà Bonchon",     image: "image/Gà bonchon.jpg",     categories: ["kho", "nong"] },
  { name: "Jollibee",       image: "image/Jollibe.jpg",        categories: ["kho", "nong"] },
  { name: "KFC",            image: "image/KFC.jpg",            categories: ["kho", "nong"] },
  { name: "Lẩu Thái Koyam", image: "image/Lẩu thái Koyam.jpg", categories: ["lau", "nuoc", "nong"] },
  { name: "Mỳ cay",         image: "image/Mỳ cay.jpg",         categories: ["nuoc", "nong"] },
  { name: "Mỳ chua cay",    image: "image/Mỳ chua cay.jpg",    categories: ["nuoc", "nong"] },
  { name: "Nem nướng",      image: "image/Nem nướng.jpg",      categories: ["nuong", "kho"] },
  { name: "Nướng Chạn",     image: "image/Nướng chạn.jpg",     categories: ["nuong", "nong"] },
  { name: "Nướng Gogi",     image: "image/Nướng gogi.jpg",     categories: ["nuong", "nong"] },
  { name: "Phở bò",         image: "image/Phở bò.jpg",         categories: ["nuoc", "nong"] },
  { name: "Poseidon",       image: "image/Poseidon.jpg",       categories: ["lau", "nuong", "lanh"] },
];
