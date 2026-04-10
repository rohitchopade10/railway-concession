const getStudentProfile = async (req, res) => {
  try {
    const { id } = req.params;

    res.status(200).json({
      success: true,
      message: "Student profile fetched successfully",
      data: { id, name: "Demo Student" },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateStudentProfile = async (req, res) => {
  try {
    const { id } = req.params;

    res.status(200).json({
      success: true,
      message: "Student profile updated successfully",
      data: { id, ...req.body },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getStudentProfile, updateStudentProfile };