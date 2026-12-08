const express = require('express');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const appointmentEvents = require('../events/appointmentEvents');

const router = express.Router();

const STATUS_ORDER = ['booked', 'checked-in', 'in-consultation', 'completed'];

// POST /api/v1/appointments (Patient only)
router.post(
  '/',
  authGuard,
  authorize('patient'),
  validateAppointment,
  async (req, res, next) => {
    try {
      const { doctorId, timeSlot } = req.body;
      const bookingDate = req.bookingDate;
      const visitType = req.resolvedVisitType;

      const doctor = await Doctor.findById(doctorId);
      if (!doctor || !doctor.isAvailable) {
        return res.status(400).json({
          success: false,
          message: 'Selected doctor does not exist or is currently unavailable.',
        });
      }

      const clash = await Appointment.findOne({
        doctorId,
        date: bookingDate,
        timeSlot,
        status: { $ne: 'cancelled' },
      });

      if (clash) {
        return res.status(409).json({
          success: false,
          message:
            'This time slot is already booked for the selected doctor. Please choose another slot.',
        });
      }

      const fee =
        visitType === 'video'
          ? Math.round(doctor.consultationFee * 0.8)
          : doctor.consultationFee;

      const randomDigits = Math.floor(100 + Math.random() * 900);
      const appointmentNo = `MS${Date.now()}${randomDigits}`;

      const appointment = await Appointment.create({
        appointmentNo,
        patientId: req.user.id,
        doctorId,
        date: bookingDate,
        timeSlot,
        visitType,
        fee,
        status: 'booked',
      });

      await appointment.populate('doctorId', 'name specialization');

      appointmentEvents.emit('appointment-booked', {
        appointmentNo: appointment.appointmentNo,
        doctorName: doctor.name,
        date: appointment.date,
        timeSlot: appointment.timeSlot,
      });

      return res.status(201).json({
        success: true,
        appointment,
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/v1/appointments/my (Patient only)
router.get('/my', authGuard, authorize('patient'), async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1, createdAt: -1 })
      .populate('doctorId', 'name specialization');

    return res.status(200).json({
      success: true,
      appointments,
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/appointments/:id/cancel (Owner only)
router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own appointments.',
      });
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: 'Only appointments with status "booked" can be cancelled.',
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');

    return res.status(200).json({
      success: true,
      appointment,
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/appointments/:id/status (Doctor only - forward-only)
router.patch(
  '/:id/status',
  authGuard,
  authorize('doctor'),
  async (req, res, next) => {
    try {
      const appointment = await Appointment.findById(req.params.id);
      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: 'Appointment not found.',
        });
      }

      const currentIndex = STATUS_ORDER.indexOf(appointment.status);
      if (currentIndex === -1 || currentIndex >= STATUS_ORDER.length - 1) {
        return res.status(400).json({
          success: false,
          message: `Cannot advance appointment from status "${appointment.status}".`,
        });
      }

      const nextStatus = STATUS_ORDER[currentIndex + 1];

      if (req.body?.status !== undefined && req.body.status !== nextStatus) {
        return res.status(400).json({
          success: false,
          message: `Invalid status transition from "${appointment.status}". Next valid status is "${nextStatus}".`,
        });
      }

      appointment.status = nextStatus;
      await appointment.save();
      await appointment.populate('doctorId', 'name specialization');

      return res.status(200).json({
        success: true,
        appointment,
      });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
