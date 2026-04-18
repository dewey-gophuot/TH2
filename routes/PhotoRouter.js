const express = require("express");
const mongoose = require("mongoose");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const router = express.Router();

router.get("/:id", async (request, response) => {
	const { id } = request.params;
	if (!mongoose.Types.ObjectId.isValid(id)) {
		return response
			.status(400)
			.json({ message: "Invalid user id. Please provide a valid User _id." });
	}

	try {
		const owner = await User.findById(id, "_id");
		if (!owner) {
			return response
				.status(400)
				.json({ message: "User id does not exist in database." });
		}

		const photos = await Photo.find(
			{ user_id: id },
			"_id user_id comments file_name date_time",
		).lean();

		const commentUserIdSet = new Set();
		photos.forEach((photo) => {
			(photo.comments || []).forEach((comment) => {
				if (comment.user_id) {
					commentUserIdSet.add(String(comment.user_id));
				}
			});
		});

		const commentUsers = await User.find(
			{ _id: { $in: Array.from(commentUserIdSet) } },
			"_id first_name last_name",
		).lean();
		const userMap = new Map(commentUsers.map((user) => [String(user._id), user]));

		const result = photos.map((photo) => ({
			_id: photo._id,
			user_id: photo.user_id,
			file_name: photo.file_name,
			date_time: photo.date_time,
			comments: (photo.comments || []).map((comment) => ({
				_id: comment._id,
				comment: comment.comment,
				date_time: comment.date_time,
				user: userMap.get(String(comment.user_id)) || null,
			})),
		}));

		return response.status(200).json(result);
	} catch (error) {
		return response.status(500).json({ message: "Failed to fetch photos of user." });
	}
});

module.exports = router;
