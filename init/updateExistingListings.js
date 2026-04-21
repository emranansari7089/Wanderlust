const mongoose = require("mongoose");
const Listing = require("../models/listing.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

// Categories list
const categories = [
  "Rooms",
  "Iconic Cities",
  "Mountains",
  "Castles",
  "Amazing Pools",
  "Camping",
  "Farms",
  "Arctic",
  "Beaches",
  "Boats",
];

// Function to get a random category
const getRandomCategory = () => {
  return categories[Math.floor(Math.random() * categories.length)];
};

async function main() {
  try {
    await mongoose.connect(MONGO_URL);
    console.log("Connected to DB");

    // Find all listings that don't have a category
    const listings = await Listing.find({ category: { $exists: false } });
    console.log(`Found ${listings.length} listings without categories`);

    // Update each listing with a random category
    for (let listing of listings) {
      listing.category = getRandomCategory();
      listing.isTrending = false; // default to not trending
      await listing.save();
      console.log(
        `Updated listing: ${listing.title} with category: ${listing.category}`
      );
    }

    console.log("All listings have been updated successfully!");
  } catch (err) {
    console.error("Error updating listings:", err);
  } finally {
    mongoose.connection.close();
  }
}

main().then(() => {
  console.log("Update script completed");
});
