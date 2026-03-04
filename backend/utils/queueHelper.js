const Appointment = require('../models/Appointment');

let io;

const setIO = (socketIO) => {
  io = socketIO;
};

const updateQueuePosition = async (doctorId, date) => {
  try {
    const dateStr = new Date(date).toISOString().split('T')[0];
    const startOfDay = new Date(dateStr);
    const endOfDay = new Date(dateStr);
    endOfDay.setDate(endOfDay.getDate() + 1);

    const appointments = await Appointment.find({
      doctor: doctorId,
      date: { $gte: startOfDay, $lt: endOfDay },
      status: { $in: ['confirmed', 'pending'] }
    })
      .sort({ tokenNumber: 1 })
      .populate({
        path: 'patient',
        populate: { path: 'userId', select: 'name' }
      });

    const queueData = appointments.map((apt, index) => ({
      appointmentId: apt._id,
      tokenNumber: apt.tokenNumber,
      position: index + 1,
      patientName: apt.patient?.userId?.name || 'Unknown',
      status: apt.status,
      timeSlot: apt.timeSlot
    }));

    if (io) {
      io.to(`queue_${doctorId}_${dateStr}`).emit('queue_update', queueData);
    }

    return queueData;
  } catch (error) {
    console.error('Error updating queue:', error);
  }
};

module.exports = { updateQueuePosition, setIO };
