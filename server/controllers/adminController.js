const getDashboardStats = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      data: {
        pendingVerifications: 15,
        readyForPrinting: 9,
        collectedThisMonth: 34,
        totalStudents: 4000,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getPendingVerifications = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      data: [],
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getDashboardStats, getPendingVerifications };