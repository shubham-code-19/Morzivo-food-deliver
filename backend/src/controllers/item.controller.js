import uploadOnCloudinary from "../config/cloudinaryUpload.js";
import Shop from "../models/shop.model.js";
import Item from "../models/item.model.js";

const addItem = async (req, res) => {
  try {
    const { name, category, price, foodtype } = req.body;

    if (!name || !category || !price || !foodtype) {
      return res
        .status(400)
        .json({ success: false, message: "All fields are required" });
    }

    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "Image is required" });
    }

    const shop = await Shop.findOne({ owner: req.userId });
    if (!shop) {
      return res
        .status(404)
        .json({ success: false, message: "Create a shop first" });
    }

    const image = await uploadOnCloudinary(req.file.path);
    if (!image) {
      return res
        .status(500)
        .json({ success: false, message: "Image upload failed" });
    }

    const item = await Item.create({
      name,
      category,
      price: Number(price),
      foodtype,
      image,
      shop: shop._id,
    });

    return res
      .status(201)
      .json({ success: true, message: "Item added successfully", item });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: `Add item error: ${error.message}` });
  }
};

const editItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { name, category, price, foodtype } = req.body;

    const shop = await Shop.findOne({ owner: req.userId });
    if (!shop) {
      return res
        .status(404)
        .json({ success: false, message: "Shop not found" });
    }

    const item = await Item.findOne({ _id: itemId, shop: shop._id });
    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });
    }

    const updateData = {};
    if (name) updateData.name = name;
    if (category) updateData.category = category;
    if (foodtype) updateData.foodtype = foodtype;
    if (price !== undefined && price !== "") updateData.price = Number(price);

    if (req.file) {
      const image = await uploadOnCloudinary(req.file.path);
      if (!image) {
        return res
          .status(500)
          .json({ success: false, message: "Image upload failed" });
      }
      updateData.image = image;
    }

    const updatedItem = await Item.findByIdAndUpdate(item._id, updateData, {
      new: true,
      runValidators: true,
    });

    return res.status(200).json({
      success: true,
      message: "Item updated successfully",
      item: updatedItem,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: `Edit item error: ${error.message}` });
  }
};


export { addItem ,editItem };