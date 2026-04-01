const messageModel = require('../schemas/messages');

module.exports = {
  getHistory: async function (uID1, uID2) {
    try {
      return await messageModel.find({
        $or: [
          { from: uID1, to: uID2 },
          { from: uID2, to: uID1 }
        ],
        isDeleted: false
      }).sort({ createdAt: 1 }).populate('from to');
    } catch (error) {
      throw error;
    }
  },

  createMessage: async function (from, to, text, type) {
    try {
      let newMessage = new messageModel({
        from: from,
        to: to,
        messageContent: {
          type: type,
          text: text
        }
      });
      await newMessage.save();
      return await messageModel.findById(newMessage._id).populate('from to');
    } catch (error) {
      throw error;
    }
  },

  getSummary: async function (currentUserID) {
    try {
      // Find the last message for each conversation involving the current user
      let summaries = await messageModel.aggregate([
        {
          $match: {
            $or: [
              { from: currentUserID },
              { to: currentUserID }
            ],
            isDeleted: false
          }
        },
        {
          $sort: { createdAt: -1 }
        },
        {
          $group: {
            _id: {
              $cond: [
                { $eq: ["$from", currentUserID] },
                "$to",
                "$from"
              ]
            },
            lastMessage: { $first: "$$ROOT" }
          }
        },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'partner'
          }
        },
        {
          $unwind: '$partner'
        },
        {
          $project: {
            _id: 0,
            partner: {
              _id: 1,
              username: 1,
              fullName: 1,
              avatarUrl: 1
            },
            lastMessage: 1
          }
        },
        {
          $sort: { "lastMessage.createdAt": -1 }
        }
      ]);
      return summaries;
    } catch (error) {
      throw error;
    }
  }
};
