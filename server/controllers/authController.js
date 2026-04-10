const registerUser = async (req, res) => {
  try {
    const { email, password, rollNumber } = req.body;

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: { email, rollNumber },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email } = req.body;

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: { email },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { registerUser, loginUser };