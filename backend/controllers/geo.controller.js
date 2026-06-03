const { GeoRegion, GeoState } = require("../database/models");
const catchAsync = require("../utils/catchAsync");

// GET /api/geo/regions
// GET /api/geo/regions?include=states
exports.getRegions = catchAsync(async (req, res) => {
  const withStates = req.query.include === "states";

  const options = {
    attributes: ["id", "name", "slug"],
    order: [["name", "ASC"]],
  };

  if (withStates) {
    options.include = [
      { model: GeoState, as: "states", attributes: ["id", "name", "slug"] },
    ];
    options.order.push([{ model: GeoState, as: "states" }, "name", "ASC"]);
  }

  const regions = await GeoRegion.findAll(options);
  res.json(regions);
});

// GET /api/geo/states?regionId=1
// GET /api/geo/states?regionSlug=north
exports.getStatesByRegion = catchAsync(async (req, res) => {
  const { regionId, regionSlug } = req.query;

  if (!regionId && !regionSlug) {
    return res
      .status(400)
      .json({
        success: false,
        message: "regionId or regionSlug query param is required",
      });
  }

  const where = regionId ? { id: regionId } : { slug: regionSlug };
  const region = await GeoRegion.findOne({ where });
  if (!region) {
    return res
      .status(404)
      .json({ success: false, message: "Region not found" });
  }

  const states = await GeoState.findAll({
    where: { region_id: region.id },
    attributes: ["id", "name", "slug", "region_id"],
    order: [["name", "ASC"]],
  });

  res.json(states);
});
