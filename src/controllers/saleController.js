import Sale from "../models/Sale.js";
import Product from "../models/Product.js";

export const createSale = async (req, res) => {
  try {
    const { products } = req.body;

    // 🔴 1. Validar que haya productos
    if (!products || products.length === 0) {
      return res.status(400).json({
        error: "La venta debe tener al menos un producto"
      });
    }

    let total = 0;
    const saleProducts = [];

    // 🔄 2. Recorrer productos
    for (const item of products) {
      const { product: productId, quantity } = item;

      // 🔴 Validar cantidad
      if (!quantity || quantity <= 0) {
        return res.status(400).json({
          error: "Cantidad inválida"
        });
      }

      // 🔍 Buscar producto en DB
      const product = await Product.findById(productId);

      if (!product) {
        return res.status(404).json({
          error: `Producto no encontrado: ${productId}`
        });
      }

      // 🔴 Validar stock
      if (product.stock < quantity) {
        return res.status(400).json({
          error: `Stock insuficiente para ${product.name}`
        });
      }

      // 💰 Calcular total
      total += product.price * quantity;

      // 📦 Preparar producto para venta
      saleProducts.push({
        product: product._id,
        quantity,
        price: product.price
      });

      // 📉 Descontar stock
      product.stock -= quantity;
      await product.save();
    }

    // 🧾 3. Crear venta
    const sale = new Sale({
      products: saleProducts,
      total
    });

    await sale.save();

    res.status(201).json(sale);

  } catch (error) {
        console.error("🔥 ERROR CREATE SALE:", error.message);
        res.status(500).json({
            error: error.message
        });
    }
};

/* export const getSales = async (req, res) => {
  try {
    const sales = await Sale.find()
      .populate("products.product") // 🔥 esto es clave
      .sort({ createdAt: -1 });     // últimas primero

    res.json(sales);

  } catch (error) {
    console.error("🔥 ERROR GET SALES:", error);
    res.status(500).json({
      error: "Error al obtener ventas"
    });
  }
}; */

/*  TOTAL VENIDO  */
export const getTotalSales = async (req, res) => {
  try {
    const result = await Sale.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: "$total" }
        }
      }
    ]);

    res.json({
      total: result[0]?.total || 0
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al calcular total" });
  }
};

/*  VENTAS POR DIA  */
export const getSalesByDay = async (req, res) => {
  try {
    const result = await Sale.aggregate([
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt"
            }
          },
          total: { $sum: "$total" },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { _id: -1 }
      }
    ]);

    res.json(result);

  } catch (error) {
    res.status(500).json({ error: "Error en reporte" });
  }
};

/*  FILTRO DE VENTAS POR FECHAS  */
export const getSalesByDateRange = async (req, res) => {
  try {
    const { from, to } = req.query;

    let filter = {};

    if (from || to) {
      filter.createdAt = {};

      if (from) {
        filter.createdAt.$gte = new Date(from);
      }

      if (to) {
        filter.createdAt.$lte = new Date(to + "T23:59:59.999Z");
      }
    }

    const sales = await Sale.find(filter)
      .populate("products.product")
      .sort({ createdAt: -1 });

    res.json(sales);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al filtrar ventas" });
  }
};

