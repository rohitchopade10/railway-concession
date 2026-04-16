const createApplication = async (req, res) => {
  try {
    res.status(201).json({
      success: true,
      message: "Application created successfully",
      data: req.body,
    });
  } catch (error) { 
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAllApplications = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      message: "Applications fetched successfully",
      data: [],
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { createApplication, getAllApplications };