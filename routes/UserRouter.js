const express = require("express");
const mongoose = require("mongoose");
const User = require("../db/userModel");
const router = express.Router();

router.get("/list", async (request, response) => {
	try {
		const users = await User.find({}, "_id first_name last_name");
		return response.status(200).json(users);
	} catch (error) {
		return response.status(500).json({ message: "Failed to fetch user list." });
	}
});

router.get("/:id", async (request, response) => {
	const { id } = request.params;
	if (!mongoose.Types.ObjectId.isValid(id)) {
		return response
			.status(400)
			.json({ message: "Invalid user id. Please provide a valid User _id." });
	}

	try {
		const user = await User.findById(
			id,
			"_id first_name last_name location description occupation",
		);

		if (!user) {
			return response
				.status(400)
				.json({ message: "User id does not exist in database." });
		}

		return response.status(200).json(user);
	} catch (error) {
		return response.status(500).json({ message: "Failed to fetch user details." });
	}
});

module.exports = router;