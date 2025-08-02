import Note from "../models/note.model.js";

export const createNote = async (req, res) => {
  try {
    const { title, content } = req.body;
    const note = new Note({ title, content, userId: req.user._id });
    await note.save();
    res.status(201).json(note);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateNote = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;

    const note = await Note.findOneAndUpdate(
      { _id: id, userId: req.user._id },
      { title, content },
      { new: true }
    );

    if (!note) {
      return res
        .status(404)
        .json({ message: "Note not found or not authorized" });
    }

    res.json(note);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const replaceNote = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;

    const note = await Note.findOneAndReplace(
      { _id: id, userId: req.user._id },
      { title, content, userId: req.user._id },
      { new: true }
    );

    if (!note) {
      return res
        .status(404)
        .json({ message: "Note not found or not authorized" });
    }

    res.json(note);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateAllNotesTitle = async (req, res) => {
  try {
    const { title } = req.body;

    const result = await Note.updateMany({ userId: req.user._id }, { title });

    res.json({ message: `${result.modifiedCount} notes updated` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteNote = async (req, res) => {
  try {
    const { id } = req.params;

    const note = await Note.findOneAndDelete({ _id: id, userId: req.user._id });

    if (!note) {
      return res
        .status(404)
        .json({ message: "Note not found or not authorized" });
    }

    res.json(note);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getPaginatedNotes = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const notes = await Note.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json(notes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getNoteByContent = async (req, res) => {
  try {
    const { content } = req.query;

    const notes = await Note.find({
      userId: req.user._id,
      content: { $regex: content, $options: "i" },
    });

    res.json(notes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getNotesWithUser = async (req, res) => {
  try {
    const notes = await Note.find({ userId: req.user._id })
      .select("title userId createdAt")
      .populate("userId", "email");

    res.json(notes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAggregatedNotes = async (req, res) => {
  try {
    const { title } = req.query;

    const matchStage = { userId: req.user._id };
    if (title) {
      matchStage.title = { $regex: title, $options: "i" };
    }

    const notes = await Note.aggregate([
      { $match: matchStage },
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      {
        $project: {
          title: 1,
          content: 1,
          createdAt: 1,
          "user.name": 1,
          "user.email": 1,
        },
      },
    ]);

    res.json(notes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteAllNotes = async (req, res) => {
  try {
    const result = await Note.deleteMany({ userId: req.user._id });
    res.json({ message: `${result.deletedCount} notes deleted` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
