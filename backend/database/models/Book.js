const { DataTypes } = require("sequelize");
const sequelize = require("../../config/database");

// Generate a URL-safe slug from a string
function toSlug(str) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const Book = sequelize.define(
  "Book",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    slug: { type: DataTypes.STRING(300), allowNull: false, unique: true },
    title: { type: DataTypes.STRING(255), allowNull: false },
    author: { type: DataTypes.STRING(255), allowNull: false },
    category: { type: DataTypes.STRING(100), allowNull: false },
    genre: { type: DataTypes.STRING(100), allowNull: true, defaultValue: "" },
    description: { type: DataTypes.TEXT, allowNull: true },
    coverImage: { type: DataTypes.STRING, allowNull: true },
    pdfPath: { type: DataTypes.STRING, allowNull: true },
    isFree: { type: DataTypes.BOOLEAN, defaultValue: false },
    status: {
      type: DataTypes.ENUM("draft", "published"),
      defaultValue: "draft",
    },
    sortOrder: { type: DataTypes.INTEGER, defaultValue: 0 },
  },
  {
    tableName: "books",
    timestamps: true,
    hooks: {
      // Auto-generate slug from title before create
      beforeCreate: async (book) => {
        if (!book.slug && book.title) {
          const base = toSlug(book.title);
          let slug = base;
          let i = 1;
          // Ensure uniqueness
          while (await Book.findOne({ where: { slug } })) {
            slug = `${base}-${i++}`;
          }
          book.slug = slug;
        }
      },
    },
  },
);

module.exports = Book;
