const Listing = require("../models/listing");
const ExpressError = require("../utils/ExpressError");
const listingSchema = Listing.schema;

module.exports.index = async (req, res) => {
  let { country, category } = req.query;
  let filter = {};

  if (country) {
    // Create a case-insensitive regular expression for partial matching
    filter.country = { $regex: country, $options: "i" };
  }

  if (category) {
    // If the user clicked the 'Trending' filter, show listings marked as trending
    if (category === "Trending") {
      filter.isTrending = true;
    } else {
      filter.category = category;
    }
  }

  // Get all listings based on filter
  const allListings = await Listing.find(filter);

  // Get trending listings
  const trendingListings = await Listing.find({ isTrending: true }).limit(4);

  res.render("listings/index", {
    allListings,
    trendingListings,
    searchQuery: country,
    currentCategory: category,
  });
};

module.exports.renderNewForm = (req, res) => {
  res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id)
    .populate({
      path: "reviews",
      populate: {
        path: "author",
      },
    })
    .populate("owner");
  if (!listing) {
    req.flash("error", "Requested listing doesn't exist");
    return res.redirect("/listings");
  }
  res.render("listings/show", { listing });
};

module.exports.createListing = async (req, res, next) => {
  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id;
  // Normalize isTrending (checkbox may send 'on') to boolean
  if (
    req.body &&
    req.body.listing &&
    typeof req.body.listing.isTrending !== "undefined"
  ) {
    const val = req.body.listing.isTrending;
    newListing.isTrending = val === true || val === "on" || val === "true";
  }
  if (req.file) {
    let imageUrl = req.file.path;
    // Replace /upload/ with /upload/w_800,h_600,c_fill,q_85/ for better quality control
    imageUrl = imageUrl.replace("/upload/", "/upload/w_800,h_600,c_fill,q_85/");
    newListing.image = {
      url: imageUrl,
      filename: req.file.filename,
    };
  }
  await newListing.save();
  req.flash("success", "New Listing Created Successfully");
  res.redirect("/listings");
};

module.exports.editListing = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id).populate("owner");
  if (!listing) {
    req.flash("error", "Requested listing doesn't exist");
    return res.redirect("/listings");
  }
  res.render("listings/edit", { listing, currentUser: req.user });
};

module.exports.updateListing = async (req, res) => {
  if (!req.body.listing) {
    throw new ExpressError(400, "Send valid data for the listing");
  }
  let { id } = req.params;
  let listing = await Listing.findById(id).populate("owner");

  if (!listing) {
    req.flash("error", "Listing not found");
    return res.redirect("/listings");
  }

  if (!req.user) {
    req.flash("error", "You must be logged in");
    return res.redirect(`/listings/${id}`);
  }

  if (req.file) {
    // Add new image
    let imageUrl = req.file.path;
    // Replace /upload/ with /upload/w_800,h_600,c_fill,q_85/ for better quality control
    imageUrl = imageUrl.replace("/upload/", "/upload/w_800,h_600,c_fill,q_85/");
    listing.image = {
      url: imageUrl,
      filename: req.file.filename,
    };
  }

  // Update other listing data
  listing.title = req.body.listing.title;
  listing.description = req.body.listing.description;
  listing.price = req.body.listing.price;
  listing.location = req.body.listing.location;
  listing.country = req.body.listing.country;

  // Validate category before updating
  const allowedCategories = listingSchema.path("category").enumValues;
  const newCategory = req.body.listing.category;

  if (!allowedCategories.includes(newCategory)) {
    req.flash("error", "Invalid category selected");
    return res.redirect(`/listings/${id}/edit`);
  }

  listing.category = newCategory;

  // Only owner can mark/unmark trending
  if (listing.owner.equals(req.user._id)) {
    if (
      req.body &&
      req.body.listing &&
      typeof req.body.listing.isTrending !== "undefined"
    ) {
      const val = req.body.listing.isTrending;
      listing.isTrending = val === true || val === "on" || val === "true";
    } else {
      listing.isTrending = false;
    }
  }

  await listing.save();
  req.flash("success", "Listing Updated Successfully");
  return res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
  let { id } = req.params;
  let deletedListing = await Listing.findByIdAndDelete(id);
  console.log(deletedListing);
  req.flash("success", "Listing Deleted Successfully");
  res.redirect("/listings");
};
