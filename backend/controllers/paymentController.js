const crypto = require('crypto');
const Razorpay = require('razorpay');
const Appointment = require('../models/Appointment');
const Service = require('../models/Service');
const User = require('../models/User');

const parseAppointmentDate = (dateInput) => {
  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
    const [year, month, day] = dateInput.split('-').map(Number);
    return new Date(year, month - 1, day, 12, 0, 0);
  }
  return new Date(dateInput);
};

const getDayRange = (dateInput) => {
  const date = parseAppointmentDate(dateInput);
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);
  return { start, end };
};

const getRazorpayInstance = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw new Error('Razorpay credentials are not configured');
  }
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

const createUnpaidAppointment = async (customerId, bookingDetails) => {
  const { serviceId, date, timeSlot, notes } = bookingDetails;

  if (!serviceId || !date || !timeSlot) {
    const error = new Error('Service ID, date, and time slot are required');
    error.statusCode = 400;
    throw error;
  }

  const service = await Service.findById(serviceId);
  if (!service) {
    const error = new Error('Service not found');
    error.statusCode = 404;
    throw error;
  }

  const appointmentDate = parseAppointmentDate(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (appointmentDate < today) {
    const error = new Error('Appointment date must be in the future');
    error.statusCode = 400;
    throw error;
  }

  const { start: dayStart, end: dayEnd } = getDayRange(date);

  const existingAppointment = await Appointment.findOne({
    providerId: service.providerId,
    date: { $gte: dayStart, $lte: dayEnd },
    timeSlot,
    status: { $nin: ['rejected', 'cancelled'] },
    $or: [
      { paymentStatus: 'paid' },
      { paymentStatus: { $exists: false } },
      { paymentStatus: null },
      { paymentStatus: 'unpaid' },
    ],
  });

  if (existingAppointment) {
    const error = new Error('Time slot already booked');
    error.statusCode = 400;
    throw error;
  }

  const customer = await User.findById(customerId);
  if (!customer) {
    const error = new Error('Customer not found');
    error.statusCode = 404;
    throw error;
  }

  const provider = await User.findById(service.providerId);
  if (!provider) {
    const error = new Error('Provider not found');
    error.statusCode = 404;
    throw error;
  }

  const appointment = new Appointment({
    customerId,
    providerId: service.providerId,
    serviceId,
    date: appointmentDate,
    timeSlot,
    serviceName: service.name,
    servicePrice: service.price,
    customerName: customer.name,
    customerEmail: customer.email,
    providerName: provider.name,
    providerEmail: provider.email,
    price: service.price,
    duration: service.duration,
    notes: notes || '',
    status: 'pending',
    paymentStatus: 'unpaid',
  });

  return appointment.save();
};

const createOrder = async (req, res) => {
  try {
    const { amount, bookingDetails } = req.body;
    const customerId = req.user.id;

    if (!amount || !bookingDetails) {
      return res.status(400).json({
        success: false,
        message: 'Amount and booking details are required',
      });
    }

    const appointment = await createUnpaidAppointment(customerId, bookingDetails);
    const amountInPaise = Math.round(Number(amount) * 100);

    if (!amountInPaise || amountInPaise < 100) {
      await Appointment.findByIdAndDelete(appointment._id);
      return res.status(400).json({
        success: false,
        message: 'Invalid payment amount',
      });
    }

    const razorpay = getRazorpayInstance();
    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: `booking_${appointment._id}`,
      notes: {
        bookingId: appointment._id.toString(),
        serviceId: bookingDetails.serviceId,
      },
    });

    appointment.razorpayOrderId = order.id;
    await appointment.save();

    res.status(201).json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
      bookingId: appointment._id,
    });
  } catch (error) {
    console.error('Create payment order error:', error);

    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'This time slot is already booked',
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to create payment order',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

const verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      bookingId,
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !bookingId) {
      return res.status(400).json({
        success: false,
        message: 'Missing payment verification fields',
      });
    }

    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment signature',
      });
    }

    const appointment = await Appointment.findOne({
      _id: bookingId,
      customerId: req.user.id,
      razorpayOrderId: razorpay_order_id,
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found for this payment',
      });
    }

    if (appointment.paymentStatus === 'paid') {
      return res.json({
        success: true,
        message: 'Payment already verified',
        appointment,
      });
    }

    appointment.paymentStatus = 'paid';
    appointment.paymentId = razorpay_payment_id;
    await appointment.save();

    await appointment.populate('serviceId', 'name description');
    await appointment.populate('customerId', 'name email phone');
    await appointment.populate('providerId', 'name email');

    res.json({
      success: true,
      message: 'Payment verified successfully',
      appointment,
    });
  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Payment verification failed',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

module.exports = {
  createOrder,
  verifyPayment,
};
