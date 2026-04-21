const Joi = require("joi");

module.exports.listingSchema = Joi.object({
  listing: Joi.object({
    title: Joi.string().required(),
    description: Joi.string().required(),
    location: Joi.string().required(),
    country: Joi.string().required(),
    category: Joi.string()
      .valid(
        "Rooms",
        "Iconic Cities",
        "Mountains",
        "Castles",
        "Amazing Pools",
        "Camping",
        "Farms",
        "Arctic",
        "Beaches",
        "Boats"
      )
      .required(),
    isTrending: Joi.alternatives()
      .try(Joi.boolean(), Joi.string().valid("on"))
      .optional(),
    price: Joi.number().required().min(0),
    image: Joi.object({
      url: Joi.string().allow("", null),
      filename: Joi.string().allow("", null),
    }).allow("", null),
  })
    .required()
    .unknown(true),
});

module.exports.reviewSchema = Joi.object({
  review: Joi.object({
    rating: Joi.string().required().min(1).max(5),
    comment: Joi.string().required(),
  }).required(),
});
