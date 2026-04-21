const Listing = require("./models/listing");
const Review = require("./models/review");
const ExpressError = require("./utils/ExpressError.js");
const { listingSchema, reviewSchema } = require("./schema.js");

module.exports.isLoggedIn = (req, res, next) => {
  if (!req.isAuthenticated()) {
    req.session.redirectUrl = req.originalUrl;
    req.flash("error", "You have to logged in first!");
    return res.redirect("/login");
  }
  next();
};

module.exports.saveRedirectUrl = (req, res, next) => {
  if (req.session.redirectUrl) {
    res.locals.redirectUrl = req.session.redirectUrl;
  }
  next();
};

module.exports.isOwner = async (req, res, next) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);

  if (!listing) {
    req.flash("error", "Listing not found!");
    return res.redirect("/listings");
  }
  if (!res.locals.currUser || !listing.owner.equals(res.locals.currUser._id)) {
    req.flash("error", "You don't have permission to make changes!");
    return res.redirect(`/listings/${id}`);
  }

  next();
};

module.exports.validateListing = (req, res, next) => {
  // If multipart form (handled by multer), fields may come as 'listing[field]' keys.
  // Normalize those into req.body.listing so Joi receives the expected shape.
  if (!req.body.listing) {
    const listingObj = {};
    for (const k of Object.keys(req.body)) {
      const m = k.match(/^listing\[(.+)\]$/);
      if (m) {
        const innerKey = m[1];
        // convert checkbox 'on' to boolean
        if (innerKey === "isTrending") {
          listingObj[innerKey] =
            req.body[k] === "on" ||
            req.body[k] === "true" ||
            req.body[k] === true;
        } else {
          listingObj[innerKey] = req.body[k];
        }
        // remove the original key to avoid root-level unknown keys
        delete req.body[k];
      }
    }
    if (Object.keys(listingObj).length) {
      req.body.listing = listingObj;
    }
  }

  // Debug: log incoming body for troubleshooting
  console.log("[validateListing] req.body:", JSON.stringify(req.body));

  let { error } = listingSchema.validate(req.body);
  if (error) {
    // Debug: log Joi error details
    console.error("[validateListing] Joi error:", error.details);
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, errMsg);
  } else {
    next();
  }
};

module.exports.validateReview = (req, res, next) => {
  let { error } = reviewSchema.validate(req.body);
  if (error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, errMsg);
  } else {
    next();
  }
};

module.exports.isAuthor = async (req, res, next) => {
  const { id, reviewId } = req.params;
  const review = await Review.findById(reviewId);

  if (!review) {
    req.flash("error", "Review not found!");
    return res.redirect("/listings");
  }
  if (!res.locals.currUser || !review.author.equals(res.locals.currUser._id)) {
    req.flash("error", "You are not the author of this review!");
    return res.redirect(`/listings/${id}`);
  }

  next();
};
