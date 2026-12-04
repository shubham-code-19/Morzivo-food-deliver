import uploadOnCloudinary from "../config/cloudinaryUpload.js";
import Shop from "../models/shop.model.js";

const createShop = async (req, res) => {
  try {
    const { name, city, state, address } = req.body;

    if (!name || !city || !state || !address) {
      return res
        .status(400)
        .json({ success: false, message: "All fields are required" });
    }

    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "Image is required" });
    }

    const existingShop = await Shop.findOne({ owner: req.userId });
    if (existingShop) {
      return res
        .status(409)
        .json({ success: false, message: "Shop already exists, use edit" });
    }

    const image = await uploadOnCloudinary(req.file.path);
    if (!image) {
      return res
        .status(500)
        .json({ success: false, message: "Image upload failed" });
    }

    const shop = await Shop.create({
      name,
      city,
      state,
      address,
      image,
      owner: req.userId,
    });

    await shop.populate("owner", "-password");

    return res
      .status(201)
      .json({ success: true, message: "Shop created successfully", shop });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: `Create shop error: ${error.message}` });
  }
};

const editShop = async (req, res) => {
  try {
    const { name, city, state, address } = req.body;

    const existingShop = await Shop.findOne({ owner: req.userId });
    if (!existingShop) {
      return res
        .status(404)
        .json({ success: false, message: "Shop not found, create first" });
    }

    const updateData = {};
    if (name) updateData.name = name;
    if (city) updateData.city = city;
    if (state) updateData.state = state;
    if (address) updateData.address = address;

    if (req.file) {
      const image = await uploadOnCloudinary(req.file.path);
      if (!image) {
        return res
          .status(500)
          .json({ success: false, message: "Image upload failed" });
      }
      updateData.image = image;
    }

    const shop = await Shop.findByIdAndUpdate(existingShop._id, updateData, {
      new: true,
      runValidators: true,
    }).populate("owner", "-password");

    return res
      .status(200)
      .json({ success: true, message: "Shop updated successfully", shop });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: `Edit shop error: ${error.message}` });
  }
};

export { createShop, editShop };