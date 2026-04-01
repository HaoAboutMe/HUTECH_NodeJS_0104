const express = require('express');
const router = express.Router();
const { CheckLogin } = require('../utils/authHandler');
const { uploadFile } = require('../utils/uploadHandler');
const messageController = require('../controllers/messages');

// GET /api/v1/messages/:userID - Lấy lịch sử chat
router.get('/:userID', CheckLogin, async (req, res) => {
  try {
    const history = await messageController.getHistory(req.user._id, req.params.userID);
    res.send(history);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

// POST /api/v1/messages - Gửi tin nhắn mới (hỗ trợ text và file)
router.post('/', CheckLogin, uploadFile.single('file'), async (req, res) => {
  try {
    const { to, text } = req.body;
    let type = 'text';
    let messageText = text;

    if (req.file) {
      type = 'file';
      messageText = req.file.filename; // Lưu tên file để phục vụ tải về sau này
    }

    const newMessage = await messageController.createMessage(req.user._id, to, messageText, type);
    
    // Lưu ý: Việc emit qua Socket sẽ được tích hợp sau khi setup Socket server
    if (global.io) {
        const recipientSocketId = global.socketMap.get(to.toString());
        if (recipientSocketId) {
            global.io.to(recipientSocketId).emit('receive_message', newMessage);
        }
    }

    res.send(newMessage);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

// GET /api/v1/messages - Lấy danh sách tóm tắt (tin nhắn cuối của mỗi user)
router.get('/', CheckLogin, async (req, res) => {
  try {
    const summaries = await messageController.getSummary(req.user._id);
    res.send(summaries);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

module.exports = router;
