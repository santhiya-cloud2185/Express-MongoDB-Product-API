const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

// Disable strictQuery warning
mongoose.set("strictQuery", false);

// MongoDB connection
mongoose.connect("mongodb://127.0.0.1:27017/sanhiyadb", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("✅ MongoDB Connected to sandiya DB"))
.catch((err) => console.log("❌ MongoDB Connection Failed:", err));

// Schema-less model (exact collection name "product")
const productSchema = new mongoose.Schema({}, { strict: false });
const Product = mongoose.model("Product", productSchema, "product");

// Route: Fetch all products
app.get("/products", async (req, res) => {
  try {
    const products = await Product.find({});
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 2️⃣ GET single product by ID
app.get("/products/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 3️⃣ POST - Add new product
app.post("/products", async (req, res) => {
  try {
    const newProduct = new Product(req.body);
    await newProduct.save();
    res.status(201).json({ message: "✅ New product added!", product: newProduct });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 4️⃣ PUT - Update a product by ID
app.put("/products/:id", async (req, res) => {
  try {
    const updatedProduct = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedProduct) return res.status(404).json({ message: "Product not found" });
    res.json({ message: "✨ Product updated!", product: updatedProduct });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 5️⃣ DELETE - Remove a product by ID
app.delete("/products/:id", async (req, res) => {
  try {
    const deletedProduct = await Product.findByIdAndDelete(req.params.id);
    if (!deletedProduct) return res.status(404).json({ message: "Product not found" });
    res.json({ message: "🗑️ Product deleted!" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 6️⃣ GET filtered products (by category or brand)
app.get("/products/filter/:key/:value", async (req, res) => {
  try {
    const filter = {};
    filter[req.params.key] = req.params.value;
    const products = await Product.find(filter);
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 7️⃣ GET sorted products (by price ascending/descending)
app.get("/products/sort/:field/:order", async (req, res) => {
  try {
    const order = req.params.order === "desc" ? -1 : 1;
    const products = await Product.find({}).sort({ [req.params.field]: order });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// Start server on port 5000
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Express Hero running at http://localhost:${PORT}`);
});
