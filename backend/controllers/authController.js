const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const LabTechnician = require('../models/LabTechnician');
const { sendNotification } = require('../utils/notificationHelper');

const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: process.env.JWT_ACCESS_EXPIRY || '15m' }
  );
};

const generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRY || '7d' }
  );
};

// Register a new patient
const registerPatient = async (req, res) => {
  try {
    const {
      name, email, password, phone,
      dateOfBirth, gender, bloodGroup,
      allergies, existingConditions, emergencyContact, address
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered.' });
    }

    // Create the User document
    const user = await User.create({
      name,
      email,
      password,
      phone,
      role: 'patient'
    });

    // Create the Patient profile
    const patient = await Patient.create({
      userId: user._id,
      dateOfBirth,
      gender,
      bloodGroup,
      allergies,
      existingConditions,
      emergencyContact,
      address
    });

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Store refresh token in user document
    user.refreshToken = refreshToken;
    await user.save();

    // Send welcome notification
    await sendNotification({
      recipient: user._id,
      type: 'system',
      title: 'Welcome!',
      message: `Welcome to the Hospital Management System, ${user.name}!`
    });

    res.status(201).json({
      success: true,
      data: {
        user: user.toJSON(),
        patient,
        accessToken,
        refreshToken
      }
    });
  } catch (error) {
    console.error('Register patient error:', error);
    res.status(500).json({ success: false, message: 'Server error during registration.', error: error.message });
  }
};

// Register a new doctor (requires admin approval)
const registerDoctor = async (req, res) => {
  try {
    const {
      name, email, password, phone,
      specialization, qualification, experience,
      consultationFee, bio
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered.' });
    }

    // Create the User document
    const user = await User.create({
      name,
      email,
      password,
      phone,
      role: 'doctor'
    });

    // Collect uploaded document paths
    const documents = req.files ? req.files.map(file => file.path) : [];

    // Create the Doctor profile with pending verification
    const doctor = await Doctor.create({
      userId: user._id,
      specialization,
      qualification,
      experience,
      consultationFee,
      bio,
      documents,
      verificationStatus: 'pending'
    });

    // Notify admins about the new registration
    const { broadcastToRole } = require('../utils/notificationHelper');
    await broadcastToRole('admin', {
      sender: user._id,
      type: 'system',
      title: 'New Doctor Registration',
      message: `Dr. ${user.name} has registered and is awaiting verification.`,
      data: { doctorId: doctor._id }
    });

    res.status(201).json({
      success: true,
      message: 'Registration successful. Your account is pending admin approval. You will be notified once verified.'
    });
  } catch (error) {
    console.error('Register doctor error:', error);
    res.status(500).json({ success: false, message: 'Server error during registration.', error: error.message });
  }
};

// Register a new lab technician (requires admin approval)
const registerLabTechnician = async (req, res) => {
  try {
    const { name, email, password, phone, specialization, certification } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered.' });
    }

    // Create the User document
    const user = await User.create({
      name,
      email,
      password,
      phone,
      role: 'labTechnician'
    });

    // Collect uploaded document paths
    const documents = req.files ? req.files.map(file => file.path) : [];

    // Create the LabTechnician profile with pending verification
    const labTechnician = await LabTechnician.create({
      userId: user._id,
      specialization,
      certification,
      documents,
      verificationStatus: 'pending'
    });

    // Notify admins about the new registration
    const { broadcastToRole } = require('../utils/notificationHelper');
    await broadcastToRole('admin', {
      sender: user._id,
      type: 'system',
      title: 'New Lab Technician Registration',
      message: `${user.name} has registered as a Lab Technician and is awaiting verification.`,
      data: { labTechnicianId: labTechnician._id }
    });

    res.status(201).json({
      success: true,
      message: 'Registration successful. Your account is pending admin approval. You will be notified once verified.'
    });
  } catch (error) {
    console.error('Register lab technician error:', error);
    res.status(500).json({ success: false, message: 'Server error during registration.', error: error.message });
  }
};

// Login user
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email and include the password field
    const user = await User.findOne({ email }).select('+password +refreshToken');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    // Check if account is active
    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Account is deactivated. Please contact admin.' });
    }

    // Compare passwords
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    // If doctor, check verification status
    if (user.role === 'doctor') {
      const doctor = await Doctor.findOne({ userId: user._id });
      if (doctor && doctor.verificationStatus === 'pending') {
        return res.status(403).json({ success: false, message: 'Your account is pending admin approval.' });
      }
      if (doctor && doctor.verificationStatus === 'rejected') {
        return res.status(403).json({ success: false, message: 'Your account has been rejected. Please contact admin.' });
      }
    }

    // If lab technician, check verification status
    if (user.role === 'labTechnician') {
      const labTech = await LabTechnician.findOne({ userId: user._id });
      if (labTech && labTech.verificationStatus === 'pending') {
        return res.status(403).json({ success: false, message: 'Your account is pending admin approval.' });
      }
      if (labTech && labTech.verificationStatus === 'rejected') {
        return res.status(403).json({ success: false, message: 'Your account has been rejected. Please contact admin.' });
      }
    }

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Store refresh token in user document
    user.refreshToken = refreshToken;
    await user.save();

    res.status(200).json({
      success: true,
      data: {
        user: user.toJSON(),
        accessToken,
        refreshToken
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error during login.', error: error.message });
  }
};

// Refresh access token
const refreshToken = async (req, res) => {
  try {
    const { refreshToken: tokenFromBody } = req.body;

    if (!tokenFromBody) {
      return res.status(400).json({ success: false, message: 'Refresh token is required.' });
    }

    // Verify the refresh token
    let decoded;
    try {
      decoded = jwt.verify(tokenFromBody, process.env.JWT_REFRESH_SECRET);
    } catch (err) {
      return res.status(401).json({ success: false, message: 'Invalid or expired refresh token.' });
    }

    // Find the user and check if the stored refresh token matches
    const user = await User.findById(decoded.id).select('+refreshToken');
    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found.' });
    }

    if (user.refreshToken !== tokenFromBody) {
      return res.status(401).json({ success: false, message: 'Refresh token does not match. Please login again.' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Account is deactivated.' });
    }

    // Generate a new access token
    const newAccessToken = generateAccessToken(user);

    res.status(200).json({
      success: true,
      data: {
        accessToken: newAccessToken
      }
    });
  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(500).json({ success: false, message: 'Server error during token refresh.', error: error.message });
  }
};

// Logout user
const logout = async (req, res) => {
  try {
    // Clear the refresh token from the user document
    await User.findByIdAndUpdate(req.user._id, { refreshToken: null });

    res.status(200).json({
      success: true,
      message: 'Logged out successfully.'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ success: false, message: 'Server error during logout.', error: error.message });
  }
};

// Get current authenticated user profile
const getMe = async (req, res) => {
  try {
    const user = req.user;
    let profile = null;

    // Populate role-specific profile
    if (user.role === 'patient') {
      profile = await Patient.findOne({ userId: user._id });
    } else if (user.role === 'doctor') {
      profile = await Doctor.findOne({ userId: user._id });
    } else if (user.role === 'labTechnician') {
      profile = await LabTechnician.findOne({ userId: user._id });
    }

    res.status(200).json({
      success: true,
      data: {
        user: user.toJSON(),
        profile
      }
    });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching profile.', error: error.message });
  }
};

module.exports = {
  registerPatient,
  registerDoctor,
  registerLabTechnician,
  login,
  refreshToken,
  logout,
  getMe
};
